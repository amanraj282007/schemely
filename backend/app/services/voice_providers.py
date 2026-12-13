from __future__ import annotations

import asyncio
import base64
from collections import defaultdict, deque
import json
import os
import time
from typing import Any

import edge_tts
import httpx

from app.core.languages import LanguageSpec, resolve_language


class SlidingWindowLimiter:
    """In-memory per-IP sliding-window rate limiter for voice/AI endpoints."""

    def __init__(self, max_requests: int = 40, window_seconds: int = 60):
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._hits: dict[str, deque[float]] = defaultdict(deque)
        self._lock = asyncio.Lock()

    async def allow(self, key: str) -> bool:
        now = time.monotonic()
        cutoff = now - self.window_seconds
        async with self._lock:
            bucket = self._hits[key]
            while bucket and bucket[0] < cutoff:
                bucket.popleft()
            if len(bucket) >= self.max_requests:
                return False
            bucket.append(now)
            return True


class VoiceProvider:
    name: str = "edge-neural"

    @property
    def configured(self) -> bool:
        return False

    @property
    def tts_configured(self) -> bool:
        return True

    async def transcribe(
        self,
        audio_bytes: bytes,
        filename: str,
        content_type: str,
        language_code: str | None,
        mode: str = "codemix",
    ) -> dict[str, Any]:
        raise NotImplementedError

    async def synthesize(self, text: str, lang: LanguageSpec) -> dict[str, Any]:
        raise NotImplementedError

    async def extract_structured_profile(
        self, message: str, language_code: str, current_profile: dict[str, Any]
    ) -> dict[str, Any] | None:
        return None


async def synthesize_with_edge_tts(text: str, lang: LanguageSpec) -> dict[str, Any]:
    """Synthesize natural humanized neural speech via Microsoft Edge Neural voices (zero API key)."""
    clipped = text.strip()[:1200]
    if not clipped:
        return {
            "audio_base64": None,
            "content_type": "audio/mpeg",
            "model": None,
            "speaker": None,
            "provider": "fallback",
            "fallback_to_browser": True,
        }
    communicate = edge_tts.Communicate(clipped, lang.edge_voice, rate="+0%")
    audio_chunks: list[bytes] = []
    async for chunk in communicate.stream():
        if chunk.get("type") == "audio" and chunk.get("data"):
            audio_chunks.append(chunk["data"])
    raw = b"".join(audio_chunks)
    if not raw:
        raise RuntimeError("Edge Neural TTS returned empty audio stream")
    return {
        "audio_base64": base64.b64encode(raw).decode("ascii"),
        "content_type": "audio/mpeg",
        "model": "edge-neural",
        "speaker": lang.edge_voice,
        "provider": "edge-neural",
        "fallback_to_browser": False,
    }


EXTRACTION_SYSTEM_PROMPT = (
    "Extract ONLY explicitly stated Indian citizen eligibility fields into strict JSON. "
    "Never guess or infer unstated numbers or boolean facts. Valid keys: "
    "user_name (string), intent ('eligibility'|'search'), search_query (string), "
    "age (int 0..120), gender ('female'|'male'|'non_binary'|'other'), "
    "state (exact Indian state/UT name), district (string), residence ('rural'|'urban'), "
    "occupation ('farmer'|'student'|'business'|'worker'|'homemaker'|'retired'|'other'), "
    "income (int annual INR), employment ('employed'|'self_employed'|'unemployed'|'retired'|'not_seeking'), "
    "bpl (bool), farmer (bool), landholding (float hectares), "
    "education ('none'|'primary'|'secondary'|'higher_secondary'|'diploma'|'undergraduate'|'postgraduate'), "
    "student (bool), disability (bool), social_category ('general'|'sc'|'st'|'obc'|'ews'|'other'), "
    "minority (bool), marital_status ('single'|'married'|'separated'|'widowed'), "
    "street_vendor (bool), pregnancy_or_recent_birth (bool), daughter_under_ten (bool). "
    "Return JSON object only."
)


class GeminiVoiceProvider(VoiceProvider):
    """Google Gemini 2.5 Flash multimodal audio STT + multilingual extraction + Edge Neural TTS."""

    name = "gemini"
    MODEL = "gemini-2.5-flash"

    def __init__(self, api_key: str):
        self._api_key = api_key

    @property
    def configured(self) -> bool:
        return bool(self._api_key)

    async def transcribe(
        self,
        audio_bytes: bytes,
        filename: str,
        content_type: str,
        language_code: str | None,
        mode: str = "codemix",
    ) -> dict[str, Any]:
        if not audio_bytes:
            return {
                "transcript": "",
                "detected_language": resolve_language(language_code).code,
                "provider": "fallback",
                "mode": mode,
                "fallback_recommended": True,
                "detail": "Empty audio payload received.",
            }

        mime = (content_type or "audio/webm").split(";")[0].strip()
        hint = resolve_language(None if language_code == "auto" else language_code)
        prompt = (
            "Transcribe this spoken Indian citizen audio accurately in its original script or natural code-mixed script "
            f"(expected language hint: {hint.name} / {hint.bcp47}, or auto-detect among English, Hindi, Telugu, Kannada, "
            "Marathi, Tamil, Bengali, Malayalam, Gujarati, Punjabi, Odia). "
            "Return strict JSON: {\"transcript\": \"...\", \"detected_language\": \"<2-letter code en|hi|te|kn|mr|ta|bn|ml|gu|pa|or>\"}."
        )
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{self.MODEL}:generateContent"
        body = {
            "contents": [
                {
                    "parts": [
                        {"text": prompt},
                        {
                            "inline_data": {
                                "mime_type": mime,
                                "data": base64.b64encode(audio_bytes).decode("ascii"),
                            }
                        },
                    ]
                }
            ],
            "generationConfig": {
                "temperature": 0,
                "responseMimeType": "application/json",
            },
        }
        async with httpx.AsyncClient(timeout=25.0) as client:
            resp = await client.post(
                url,
                headers={"x-goog-api-key": self._api_key, "Content-Type": "application/json"},
                json=body,
            )
            resp.raise_for_status()
            payload = resp.json()

        raw_text = (
            payload.get("candidates", [{}])[0]
            .get("content", {})
            .get("parts", [{}])[0]
            .get("text", "{}")
        )
        parsed = json.loads(raw_text)
        return {
            "transcript": (parsed.get("transcript") or "").strip(),
            "detected_language": resolve_language(parsed.get("detected_language") or hint.code).code,
            "provider": self.name,
            "mode": mode,
            "fallback_recommended": False,
        }

    async def synthesize(self, text: str, lang: LanguageSpec) -> dict[str, Any]:
        return await synthesize_with_edge_tts(text, lang)

    async def extract_structured_profile(
        self, message: str, language_code: str, current_profile: dict[str, Any]
    ) -> dict[str, Any] | None:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{self.MODEL}:generateContent"
        body = {
            "contents": [
                {
                    "parts": [
                        {
                            "text": (
                                f"{EXTRACTION_SYSTEM_PROMPT}\n"
                                f"Language: {language_code}\n"
                                f"Current known profile: {json.dumps(current_profile)}\n"
                                f"Citizen message: {message}"
                            )
                        }
                    ]
                }
            ],
            "generationConfig": {
                "temperature": 0,
                "responseMimeType": "application/json",
            },
        }
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.post(
                url,
                headers={"x-goog-api-key": self._api_key, "Content-Type": "application/json"},
                json=body,
            )
            if resp.is_success:
                raw_text = (
                    resp.json()
                    .get("candidates", [{}])[0]
                    .get("content", {})
                    .get("parts", [{}])[0]
                    .get("text", "{}")
                )
                parsed = json.loads(raw_text)
                if isinstance(parsed, dict):
                    return parsed
        return None


class GroqVoiceProvider(VoiceProvider):
    """Groq Whisper large-v3-turbo STT + Llama 3.3 extraction + Edge Neural TTS."""

    name = "groq"

    def __init__(self, api_key: str):
        self._api_key = api_key

    @property
    def configured(self) -> bool:
        return bool(self._api_key)

    async def transcribe(
        self,
        audio_bytes: bytes,
        filename: str,
        content_type: str,
        language_code: str | None,
        mode: str = "codemix",
    ) -> dict[str, Any]:
        if not audio_bytes:
            return {
                "transcript": "",
                "detected_language": resolve_language(language_code).code,
                "provider": "fallback",
                "mode": mode,
                "fallback_recommended": True,
                "detail": "Empty audio payload received.",
            }
        data: dict[str, str] = {"model": "whisper-large-v3-turbo", "response_format": "verbose_json"}
        if language_code and language_code != "auto":
            data["language"] = resolve_language(language_code).code

        files = {"file": (filename or "recording.webm", audio_bytes, content_type or "audio/webm")}
        async with httpx.AsyncClient(timeout=25.0) as client:
            resp = await client.post(
                "https://api.groq.com/openai/v1/audio/transcriptions",
                headers={"Authorization": f"Bearer {self._api_key}"},
                data=data,
                files=files,
            )
            resp.raise_for_status()
            payload = resp.json()

        return {
            "transcript": (payload.get("text") or "").strip(),
            "detected_language": resolve_language(payload.get("language") or language_code).code,
            "provider": self.name,
            "mode": mode,
            "fallback_recommended": False,
        }

    async def synthesize(self, text: str, lang: LanguageSpec) -> dict[str, Any]:
        return await synthesize_with_edge_tts(text, lang)

    async def extract_structured_profile(
        self, message: str, language_code: str, current_profile: dict[str, Any]
    ) -> dict[str, Any] | None:
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.post(
                "https://api.groq.com/openai/v1/chat/completions",
                headers={"Authorization": f"Bearer {self._api_key}", "Content-Type": "application/json"},
                json={
                    "model": "llama-3.3-70b-versatile",
                    "temperature": 0,
                    "response_format": {"type": "json_object"},
                    "messages": [
                        {"role": "system", "content": EXTRACTION_SYSTEM_PROMPT},
                        {
                            "role": "user",
                            "content": f"Language: {language_code}\nCurrent known profile: {json.dumps(current_profile)}\nCitizen message: {message}",
                        },
                    ],
                },
            )
            if resp.is_success:
                content = resp.json().get("choices", [{}])[0].get("message", {}).get("content", "")
                parsed = json.loads(content)
                if isinstance(parsed, dict):
                    return parsed
        return None


class SarvamVoiceProvider(VoiceProvider):
    """Sarvam AI provider (Saaras v4 STT, Sarvam 105B extraction, Edge Neural / Bulbul TTS)."""

    name = "sarvam"
    BASE_URL = "https://api.sarvam.ai"

    def __init__(self, api_key: str):
        self._api_key = api_key

    @property
    def configured(self) -> bool:
        return bool(self._api_key)

    def _headers(self) -> dict[str, str]:
        return {"api-subscription-key": self._api_key}

    async def transcribe(
        self,
        audio_bytes: bytes,
        filename: str,
        content_type: str,
        language_code: str | None,
        mode: str = "codemix",
    ) -> dict[str, Any]:
        if not audio_bytes:
            return {
                "transcript": "",
                "detected_language": resolve_language(language_code).code,
                "provider": "fallback",
                "mode": mode,
                "fallback_recommended": True,
                "detail": "Empty audio payload received.",
            }

        sarvam_lang = (
            "unknown"
            if not language_code or language_code == "auto"
            else resolve_language(language_code).sarvam_code
        )
        data = {
            "model": "saaras:v4",
            "language_code": sarvam_lang,
            "mode": mode if mode in {"transcribe", "translate", "codemix"} else "codemix",
        }
        files = {
            "file": (
                filename or "recording.webm",
                audio_bytes,
                content_type or "audio/webm",
            )
        }

        async with httpx.AsyncClient(timeout=25.0) as client:
            resp = await client.post(
                f"{self.BASE_URL}/speech-to-text",
                headers=self._headers(),
                data=data,
                files=files,
            )
            resp.raise_for_status()
            payload = resp.json()

        detected = resolve_language(payload.get("language_code") or language_code).code
        return {
            "transcript": (payload.get("transcript") or "").strip(),
            "detected_language": detected,
            "provider": self.name,
            "mode": data["mode"],
            "fallback_recommended": False,
        }

    async def synthesize(self, text: str, lang: LanguageSpec) -> dict[str, Any]:
        clipped = text[:1200]
        sarvam_speaker = "simran_en_customer" if lang.code == "en" else ("kavya_hi_conversational" if lang.code == "hi" else "priya")
        sarvam_model = "bulbul:v3" if lang.code in {"ml", "or"} or sarvam_speaker == "priya" else "bulbul:v4-flash"
        async with httpx.AsyncClient(timeout=20.0) as client:
            resp = await client.post(
                f"{self.BASE_URL}/text-to-speech",
                headers={**self._headers(), "Content-Type": "application/json"},
                json={
                    "text": clipped,
                    "language_code": lang.sarvam_code,
                    "model": sarvam_model,
                    "speaker": sarvam_speaker,
                },
            )
            if resp.is_success:
                audios = resp.json().get("audios") or []
                if audios:
                    return {
                        "audio_base64": audios[0],
                        "content_type": "audio/wav",
                        "model": sarvam_model,
                        "speaker": sarvam_speaker,
                        "provider": self.name,
                        "fallback_to_browser": False,
                    }
        return await synthesize_with_edge_tts(text, lang)

    async def extract_structured_profile(
        self, message: str, language_code: str, current_profile: dict[str, Any]
    ) -> dict[str, Any] | None:
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.post(
                f"{self.BASE_URL}/v2/chat/completions",
                headers={**self._headers(), "Content-Type": "application/json"},
                json={
                    "model": "sarvam-105b",
                    "temperature": 0,
                    "response_format": {"type": "json_object"},
                    "messages": [
                        {"role": "system", "content": EXTRACTION_SYSTEM_PROMPT},
                        {
                            "role": "user",
                            "content": f"Language: {language_code}\nCurrent known profile: {json.dumps(current_profile)}\nCitizen message: {message}",
                        },
                    ],
                },
            )
            if resp.is_success:
                content = resp.json().get("choices", [{}])[0].get("message", {}).get("content", "")
                parsed = json.loads(content)
                if isinstance(parsed, dict):
                    return parsed
        return None


class EdgeNeuralFallbackProvider(VoiceProvider):
    """Zero-API-key provider: Edge Neural humanized TTS + browser Web Speech STT + multilingual NLP."""

    name = "edge-neural"

    async def transcribe(
        self,
        audio_bytes: bytes,
        filename: str,
        content_type: str,
        language_code: str | None,
        mode: str = "codemix",
    ) -> dict[str, Any]:
        return {
            "transcript": "",
            "detected_language": resolve_language(language_code).code,
            "provider": "browser",
            "mode": mode,
            "fallback_recommended": True,
            "detail": "Using browser speech recognition (add GEMINI_API_KEY, GROQ_API_KEY, or SARVAM_API_KEY on backend for server-side audio transcription).",
        }

    async def synthesize(self, text: str, lang: LanguageSpec) -> dict[str, Any]:
        try:
            return await synthesize_with_edge_tts(text, lang)
        except Exception:
            return {
                "audio_base64": None,
                "content_type": "audio/mpeg",
                "model": None,
                "speaker": None,
                "provider": "fallback",
                "fallback_to_browser": True,
                "detail": "Neural TTS temporarily unreachable; using browser speech synthesis.",
            }


def get_voice_provider() -> VoiceProvider:
    preferred = os.getenv("VOICE_PROVIDER", "auto").strip().lower()
    gemini_key = os.getenv("GEMINI_API_KEY", "").strip()
    groq_key = os.getenv("GROQ_API_KEY", "").strip()
    sarvam_key = os.getenv("SARVAM_API_KEY", "").strip()

    if preferred == "gemini" and gemini_key:
        return GeminiVoiceProvider(gemini_key)
    if preferred == "groq" and groq_key:
        return GroqVoiceProvider(groq_key)
    if preferred == "sarvam" and sarvam_key:
        return SarvamVoiceProvider(sarvam_key)

    if gemini_key:
        return GeminiVoiceProvider(gemini_key)
    if groq_key:
        return GroqVoiceProvider(groq_key)
    if sarvam_key:
        return SarvamVoiceProvider(sarvam_key)
    return EdgeNeuralFallbackProvider()
