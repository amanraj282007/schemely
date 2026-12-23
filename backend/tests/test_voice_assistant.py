from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool
import pytest

from app.core.db import get_db
from app.main import app
from app.models.catalog import Base
from app.services.seed import seed


@pytest.fixture(scope="module")
def db_engine():
    engine = create_engine(
        "sqlite://",
        poolclass=StaticPool,
        connect_args={"check_same_thread": False},
    )
    Base.metadata.create_all(engine)
    with Session(engine) as db, db.begin():
        seed(db)
    yield engine
    engine.dispose()


@pytest.fixture
def client(db_engine):
    def override():
        with Session(db_engine) as session:
            yield session

    app.dependency_overrides[get_db] = override
    with TestClient(app) as test:
        yield test
    app.dependency_overrides.clear()


def test_voice_capabilities_lists_11_languages(client):
    resp = client.get("/api/voice/capabilities")
    assert resp.status_code == 200
    data = resp.json()
    assert data["no_audio_retention"] is True
    assert data["tts_configured"] is True
    codes = [item["code"] for item in data["languages"]]
    assert codes == ["en", "hi", "te", "kn", "mr", "ta", "bn", "ml", "gu", "pa", "or"]
    names = [item["name"] for item in data["languages"]]
    assert "Andhra" not in names
    te = next(item for item in data["languages"] if item["code"] == "te")
    assert "Andhra Pradesh" in te["notes"] and "Telangana" in te["notes"]


def test_hinglish_extraction_never_assumes_missing_fields(client):
    resp = client.post(
        "/api/voice/converse",
        json={
            "message": "Namaste, mera naam Ram hai. Meri umar 45 saal hai. Main ek kisan hoon. Mere parivaar ki aay kam hai.",
            "language": "hi",
            "profile": {},
            "confirmed": False,
        },
    )
    assert resp.status_code == 200
    assert resp.headers["cache-control"] == "no-store"
    data = resp.json()
    assert data["user_name"] == "Ram"
    assert data["extracted_profile"]["age"] == 45
    assert data["extracted_profile"]["occupation"] == "farmer"
    assert data["extracted_profile"]["farmer"] is True
    assert "income" not in data["extracted_profile"]
    assert "state" not in data["extracted_profile"]
    assert "state" in data["missing_fields"]
    assert "income" in data["missing_fields"]
    assert data["recommendations"] is None


def test_telugu_and_english_ap_extraction_and_confirmation(client):
    turn1 = client.post(
        "/api/voice/converse",
        json={
            "message": "Naaku government schemes kavali. Nenu oka raitu in Andhra Pradesh.",
            "language": "te",
            "profile": {},
            "confirmed": False,
        },
    )
    assert turn1.status_code == 200
    d1 = turn1.json()
    assert d1["detected_language"] == "te"
    assert d1["extracted_profile"]["state"] == "Andhra Pradesh"
    assert d1["extracted_profile"]["farmer"] is True

    turn2 = client.post(
        "/api/voice/converse",
        json={
            "message": "My age is 32, annual income 90000, rural village, landholding 1.5 hectares.",
            "language": "en",
            "profile": d1["extracted_profile"],
            "confirmed": False,
        },
    )
    assert turn2.status_code == 200
    d2 = turn2.json()
    assert d2["ready_for_confirmation"] is True
    assert d2["extracted_profile"]["landholding"] == 1.5
    assert d2["extracted_profile"]["income"] == 90000

    confirmed = client.post(
        "/api/voice/converse",
        json={
            "message": "Confirm and find my schemes",
            "language": "en",
            "profile": d2["extracted_profile"],
            "confirmed": True,
        },
    )
    assert confirmed.status_code == 200
    d3 = confirmed.json()
    assert d3["recommendations"] is not None
    by_id = {item["scheme"]["id"]: item for item in d3["recommendations"]["items"]}
    assert by_id["pm-kisan"]["status"] == "likely"


def test_voice_search_intent_returns_real_schemes(client):
    resp = client.post(
        "/api/voice/converse",
        json={
            "message": "Show schemes for women entrepreneurs in Karnataka",
            "language": "en",
            "profile": {},
            "confirmed": False,
        },
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["intent"] == "search"
    assert data["search_filters"]["state"] == "Karnataka"
    assert data["search_results"] is not None
    assert len(data["search_results"]) >= 1


def test_edge_neural_tts_and_transcribe_fallback_without_api_key(client, monkeypatch):
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    monkeypatch.delenv("GROQ_API_KEY", raising=False)
    monkeypatch.delenv("SARVAM_API_KEY", raising=False)

    speak_resp = client.post(
        "/api/voice/speak",
        json={"text": "नमस्ते! मैं स्कीमली एआई हूँ।", "language": "hi"},
    )
    assert speak_resp.status_code == 200
    speak_json = speak_resp.json()
    assert speak_json["provider"] in {"edge-neural", "fallback"}
    if speak_json["provider"] == "edge-neural":
        assert speak_json["audio_base64"]
        assert speak_json["content_type"] == "audio/mpeg"
        assert speak_json["fallback_to_browser"] is False

    tx_resp = client.post(
        "/api/voice/transcribe",
        files={"file": ("clip.webm", b"dummy-audio-bytes", "audio/webm")},
        data={"language_code": "hi-IN", "mode": "codemix"},
    )
    assert tx_resp.status_code == 200
    assert tx_resp.json()["fallback_recommended"] is True


def test_parse_helpers_and_capabilities_privacy(client, monkeypatch):
    from app.services.voice_providers import SlidingWindowLimiter, normalize_audio_mime, parse_json_loose

    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    monkeypatch.delenv("GROQ_API_KEY", raising=False)
    monkeypatch.delenv("SARVAM_API_KEY", raising=False)

    assert parse_json_loose('```json\n{"transcript": "नमस्ते", "detected_language": "hi"}\n```') == {
        "transcript": "नमस्ते",
        "detected_language": "hi",
    }
    assert normalize_audio_mime("audio/webm;codecs=opus", "clip.webm") == "audio/webm"
    assert normalize_audio_mime("application/octet-stream", "voice.m4a") == "audio/mp4"

    caps = client.get("/api/voice/capabilities").json()
    assert caps["provider"] == "edge-neural"
    assert caps["provider_configured"] is False
    assert caps["audio_stored_by_schemely"] is False
    assert caps["cloud_stt_used_when_configured"] is False

    limiter = SlidingWindowLimiter(max_requests=2, window_seconds=60, max_keys=2)
    limiter._hits["stale-ip"].append(0.0)
    limiter._prune_stale(cutoff=10.0)
    assert "stale-ip" not in limiter._hits

    hindi_search = client.post(
        "/api/voice/converse",
        json={
            "message": "महाराष्ट्र के किसान के लिए योजना दिखाओ",
            "language": "hi",
            "profile": {},
            "confirmed": False,
        },
    )
    assert hindi_search.status_code == 200
    hd = hindi_search.json()
    assert hd["detected_language"] == "hi"
    assert hd["intent"] == "search"
    assert hd["search_filters"]["category"] == "agriculture"
    assert hd["search_filters"]["state"] == "Maharashtra"


def test_student_negation_and_accurate_eligibility_ranking(client):
    turn = client.post(
        "/api/voice/converse",
        json={
            "message": "Hello, I am an 18 year old male student in Bangalore. My category is general and I am not from any minority group. Annual family income is 5 lakh.",
            "language": "en",
            "profile": {},
            "confirmed": False,
        },
    )
    assert turn.status_code == 200
    d = turn.json()
    assert d["extracted_profile"]["age"] == 18
    assert d["extracted_profile"]["state"] == "Karnataka"
    assert d["extracted_profile"]["student"] is True
    assert d["extracted_profile"]["social_category"] == "general"
    assert d["extracted_profile"]["minority"] is False
    assert d["extracted_profile"]["income"] == 500000
    assert d["ready_for_confirmation"] is True
    assert d["missing_fields"] == ["education"]

    turn2 = client.post(
        "/api/voice/converse",
        json={
            "message": "My education level is undergraduate",
            "language": "en",
            "profile": d["extracted_profile"],
            "confirmed": False,
        },
    )
    assert turn2.status_code == 200
    d2 = turn2.json()
    assert d2["extracted_profile"]["education"] == "undergraduate"
    assert d2["missing_fields"] == []

    # Confirmed evaluation: student schemes appear likely, Atal Pension Yojana is NOT likely for a student
    checked = client.post(
        "/api/voice/converse",
        json={
            "message": "Confirm",
            "language": "en",
            "profile": d2["extracted_profile"],
            "confirmed": True,
        },
    )
    assert checked.status_code == 200
    items = checked.json()["recommendations"]["items"]
    by_id = {item["scheme"]["id"]: item for item in items}
    assert by_id["pm-vidyalaxmi"]["status"] == "likely"
    assert by_id["nats"]["status"] == "likely"
    # Confirmed evaluation: student schemes appear likely; ineligible APY is excluded from top 120 or marked ineligible
    assert "apy" not in by_id or by_id["apy"]["status"] == "ineligible"
    full = client.post("/api/eligibility/check?limit=5000", json=d2["extracted_profile"]).json()
    full_by_id = {item["scheme"]["id"]: item for item in full["items"]}
    assert full_by_id["apy"]["status"] == "ineligible"


def test_hinglish_umra_sal_replies_in_hindi_and_captures_age(client):
    turn = client.post(
        "/api/voice/converse",
        json={
            "message": "mera naam Aman Raj hai main Uttar Pradesh Jile ka hun aur Meri Umra 18 Sal Hai Mere Liye please government yojana dhund Lijiye",
            "language": "en",
            "profile": {},
            "confirmed": False,
        },
    )
    assert turn.status_code == 200
    d = turn.json()
    assert d["detected_language"] == "hi"
    assert d["user_name"] == "Aman"
    assert d["extracted_profile"]["state"] == "Uttar Pradesh"
    assert d["extracted_profile"]["age"] == 18
    assert "age" not in d["missing_fields"]
    # Must reply in Hindi (Devanagari) even when UI selector passed language="en"
    assert "नमस्ते Aman" in d["reply"]
    assert "How old are you" not in d["reply"]


def test_hindi_conversation_stays_hindi_through_education_and_confirm(client):
    t1 = client.post(
        "/api/voice/converse",
        json={
            "message": "मेरा नाम अमन है, उम्र 18 साल, मैं उत्तर प्रदेश का छात्र हूँ",
            "language": "en",
            "profile": {},
            "confirmed": False,
        },
    )
    assert t1.status_code == 200
    d1 = t1.json()
    assert d1["detected_language"] == "hi"
    assert d1["extracted_profile"]["student"] is True
    assert d1["extracted_profile"]["state"] == "Uttar Pradesh"

    history = [
        {"role": "user", "content": "मेरा नाम अमन है, उम्र 18 साल, मैं उत्तर प्रदेश का छात्र हूँ"},
        {"role": "assistant", "content": d1["reply"]},
    ]

    t2 = client.post(
        "/api/voice/converse",
        json={
            "message": "My education level is undergraduate",
            "language": "en",
            "profile": d1["extracted_profile"],
            "confirmed": False,
            "history": [*history, {"role": "user", "content": "My education level is undergraduate"}],
        },
    )
    assert t2.status_code == 200
    d2 = t2.json()
    assert d2["detected_language"] == "hi"
    assert d2["extracted_profile"]["education"] == "undergraduate"
    assert "नीचे दर्ज कर ली है" in d2["reply"]

    t2_hi = client.post(
        "/api/voice/converse",
        json={
            "message": "उच्च माध्यमिक",
            "language": "hi",
            "profile": d1["extracted_profile"],
            "confirmed": False,
        },
    )
    assert t2_hi.status_code == 200
    assert t2_hi.json()["extracted_profile"]["education"] == "higher_secondary"

    t3 = client.post(
        "/api/voice/converse",
        json={
            "message": "पुष्टि करें और योजनाएं खोजें",
            "language": "hi",
            "profile": d2["extracted_profile"],
            "confirmed": True,
            "history": [*history, {"role": "assistant", "content": d2["reply"]}],
        },
    )
    assert t3.status_code == 200
    d3 = t3.json()
    assert d3["detected_language"] == "hi"
    assert "योजनाओं की जांच की गई" in d3["reply"]
    assert d3["recommendations"] is not None


def test_hinglish_varsh_chhatra_and_bare_number_age(client):
    r1 = client.post(
        "/api/voice/converse",
        json={
            "message": "mera naam Aman Raj hai aur Main 18 varsh ka hun aur main Uttar Pradesh Ghazipur ka hun Mere Liye scheme dhundh liya Main Ek Chhatra hun",
            "language": "hi",
            "profile": {},
            "confirmed": False,
        },
    )
    assert r1.status_code == 200
    d1 = r1.json()
    assert d1["detected_language"] == "hi"
    assert d1["user_name"] == "Aman"
    assert d1["extracted_profile"]["age"] == 18
    assert d1["extracted_profile"]["state"] == "Uttar Pradesh"
    assert d1["extracted_profile"]["occupation"] == "student"
    assert d1["extracted_profile"]["student"] is True
    assert "age" not in d1["missing_fields"]

    # Bare number follow-up ("18") must capture age and never loop asking age again
    r2 = client.post(
        "/api/voice/converse",
        json={
            "message": "18",
            "language": "hi",
            "profile": {"state": "Uttar Pradesh", "occupation": "student", "student": True, "education": "higher_secondary"},
            "confirmed": False,
        },
    )
    assert r2.status_code == 200
    d2 = r2.json()
    assert d2["extracted_profile"]["age"] == 18
    assert "age" not in d2["missing_fields"]
    assert "उम्र" not in d2["reply"]

    # Hindi postposition "ka" in "UP Ghazipur ka student hu" must resolve Uttar Pradesh, not Karnataka
    r3 = client.post(
        "/api/voice/converse",
        json={
            "message": "Mera naam Aman hai, meri umar 18 varsh hai, main UP Ghazipur ka student hu",
            "language": "hi",
            "profile": {},
            "confirmed": False,
        },
    )
    assert r3.status_code == 200
    d3 = r3.json()
    assert d3["extracted_profile"]["state"] == "Uttar Pradesh"
    assert d3["extracted_profile"]["age"] == 18
    assert d3["extracted_profile"]["student"] is True
