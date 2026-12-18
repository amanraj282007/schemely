from __future__ import annotations

import asyncio
import base64
from collections import defaultdict, deque
import json
import os
import re
import time
from typing import Any

import edge_tts
import httpx

from app.core.languages import LanguageSpec, resolve_language


class SlidingWindowLimiter:
    """In-memory per-IP sliding-window rate limiter with stale bucket pruning."""

    def __init__(self, max_requests: int = 40, window_seconds: int = 60, max_keys: int = 2048):
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self.max_keys = max_keys
        self._hits: dict[str, deque[float]] = defaultdict(deque)
        self._lock = asyncio.Lock()

    def _prune_stale(self, cutoff: float) -> None:
        stale_keys = [
            k for k, dq in self._hits.items()
            if not dq or dq[-1] < cutoff
        ]
        for k in stale_keys:
            del self._hits[k]
        if len(self._hits) > self.max_keys:
            oldest = sorted(self._hits.items(), key=lambda item: item[1][-1] if item[1] else 0.0)
            for k, _ in oldest[: len(self._hits) - self.max_keys]:
                del self._hits[k]

    async def allow(self, key: str) -> bool:
        now = time.monotonic()
        cutoff = now - self.window_seconds
        async with self._lock:
            self._prune_stale(cutoff)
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

    async def generate_conversational_reply(
        self,
        *,
        message: str,
        language_name: str,
        language_code: str,
        user_name: str | None,
        extracted_profile: dict[str, Any],
        missing_fields: list[str],
        intent: str,
        scheme_names: list[str],
        counts: dict[str, int] | None,
        default_reply: str,
    ) -> str:
        return default_reply


def parse_json_loose(raw_text: str) -> dict[str, Any]:
    cleaned = (raw_text or "").strip()
    if cleaned.startswith("```"):
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned, flags=re.IGNORECASE)
        cleaned = re.sub(r"\s*```$", "", cleaned)
    try:
        parsed = json.loads(cleaned)
        return parsed if isinstance(parsed, dict) else {}
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", cleaned, flags=re.DOTALL)
        if match:
            try:
                parsed = json.loads(match.group(0))
                return parsed if isinstance(parsed, dict) else {}
            except json.JSONDecodeError:
                return {}
        return {}


def normalize_audio_mime(content_type: str | None, filename: str | None) -> str:
    raw = (content_type or "").split(";")[0].strip().lower()
    allowed = {
        "audio/webm",
        "audio/ogg",
        "audio/wav",
        "audio/x-wav",
        "audio/mp4",
        "audio/aac",
        "audio/mpeg",
        "audio/mp3",
        "audio/flac",
    }
    if raw in allowed:
        return "audio/wav" if raw == "audio/x-wav" else ("audio/mp3" if raw == "audio/mpeg" else raw)
    ext = (filename or "").rsplit(".", 1)[-1].lower()
    ext_map = {
        "webm": "audio/webm",
        "ogg": "audio/ogg",
        "oga": "audio/ogg",
        "wav": "audio/wav",
        "mp4": "audio/mp4",
        "m4a": "audio/mp4",
        "mp3": "audio/mp3",
        "aac": "audio/aac",
        "flac": "audio/flac",
    }
    return ext_map.get(ext, "audio/webm")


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
    """Google Gemini multimodal audio STT + multilingual extraction + Edge Neural TTS."""

    name = "gemini"
    MODELS = (
        "gemini-2.5-flash-lite",
        "gemini-3.5-flash-lite",
        "gemini-3.8-flash",
        "gemini-4-hydrogen",
    )

    def __init__(self, api_key: str):
        self._api_key = api_key

    @property
    def configured(self) -> bool:
        return bool(self._api_key)

    async def _post_generate(
        self, body: dict[str, Any], timeout: float = 25.0
    ) -> dict[str, Any]:
        last_error: Exception | None = None
        async with httpx.AsyncClient(timeout=timeout) as client:
            for model_id in self.MODELS:
                url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_id}:generateContent"
                resp = await client.post(
                    url,
                    headers={
                        "x-goog-api-key": self._api_key,
                        "Content-Type": "application/json",
                    },
                    json=body,
                )
                if resp.is_success:
                    return resp.json()
                try:
                    resp.raise_for_status()
                except httpx.HTTPStatusError as exc:
                    last_error = exc
                    # Only retry next model on model-availability/rate-limit/argument errors; stop on auth 401/403
                    if exc.response.status_code in {401, 403}:
                        raise
        if last_error:
            raise last_error
        raise RuntimeError("No Gemini models responded.")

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

        mime = normalize_audio_mime(content_type, filename)
        hint = resolve_language(None if language_code == "auto" else language_code)
        lang_hint_line = (
            "Auto-detect the spoken language across Hindi (hi), Hinglish (hi), English (en), Telugu (te), "
            "Kannada (kn), Marathi (mr), Tamil (ta), Bengali (bn), Malayalam (ml), Gujarati (gu), Punjabi (pa), or Odia (or)."
            if not language_code or language_code == "auto"
            else f"Primary expected language: {hint.name} ({hint.bcp47}), though speaker may code-mix with English or another Indian language."
        )
        prompt = (
            "You are a precise speech-to-text transcriber for Indian citizens speaking about government welfare schemes. "
            f"{lang_hint_line} "
            "Transcribe verbatim in the speaker's native script (for example Devanagari for Hindi/Marathi, Telugu script for Telugu, etc.) or natural Hinglish/English if spoken in English. "
            "If the audio has no clear speech or only silence/noise, return an empty string for transcript. "
            'Return strict JSON only: {"transcript": "...", "detected_language": "en|hi|te|kn|mr|ta|bn|ml|gu|pa|or"}.'
        )
        body = {
            "contents": [
                {
                    "role": "user",
                    "parts": [
                        {"text": prompt},
                        {
                            "inlineData": {
                                "mimeType": mime,
                                "data": base64.b64encode(audio_bytes).decode("ascii"),
                            }
                        },
                    ],
                }
            ],
            "generationConfig": {
                "responseMimeType": "application/json",
            },
        }
        payload = await self._post_generate(body, timeout=28.0)

        raw_text = (
            payload.get("candidates", [{}])[0]
            .get("content", {})
            .get("parts", [{}])[0]
            .get("text", "{}")
        )
        parsed = parse_json_loose(raw_text)
        return {
            "transcript": str(parsed.get("transcript") or "").strip(),
            "detected_language": resolve_language(str(parsed.get("detected_language") or hint.code)).code,
            "provider": self.name,
            "mode": mode,
            "fallback_recommended": False,
        }

    async def synthesize(self, text: str, lang: LanguageSpec) -> dict[str, Any]:
        return await synthesize_with_edge_tts(text, lang)

    async def extract_structured_profile(
        self, message: str, language_code: str, current_profile: dict[str, Any]
    ) -> dict[str, Any] | None:
        body = {
            "contents": [
                {
                    "role": "user",
                    "parts": [
                        {
                            "text": (
                                f"{EXTRACTION_SYSTEM_PROMPT}\n"
                                f"Language: {language_code}\n"
                                f"Current known profile: {json.dumps(current_profile)}\n"
                                f"Citizen message: {message}"
                            )
                        }
                    ],
                }
            ],
            "generationConfig": {
                "responseMimeType": "application/json",
            },
        }
        try:
            payload = await self._post_generate(body, timeout=15.0)
            raw_text = (
                payload.get("candidates", [{}])[0]
                .get("content", {})
                .get("parts", [{}])[0]
                .get("text", "{}")
            )
            parsed = parse_json_loose(raw_text)
            if parsed:
                return parsed
        except Exception:
            pass
        return None

    async def generate_conversational_reply(
        self,
        *,
        message: str,
        language_name: str,
        language_code: str,
        user_name: str | None,
        extracted_profile: dict[str, Any],
        missing_fields: list[str],
        intent: str,
        scheme_names: list[str],
        counts: dict[str, int] | None,
        default_reply: str,
    ) -> str:
        grounding = {
            "intent": intent,
            "user_name": user_name,
            "extracted_profile": extracted_profile,
            "missing_fields": missing_fields[:2],
            "verified_scheme_names": scheme_names[:4],
            "verified_counts": counts,
        }
        prompt = (
            f"You are Schemely AI, a friendly, clear, respectful Indian citizen welfare assistant. "
            f"Respond naturally in {language_name} ({language_code}) in 1 to 3 concise sentences suitable for speaking aloud. "
            f"Never invent scheme names, money amounts, or rules outside verified_scheme_names and extracted_profile. "
            f"If intent is 'clarify' or missing_fields is non-empty before confirmation, briefly acknowledge what was understood and politely ask for at most 2 missing fields from missing_fields. "
            f"If intent is 'eligibility' with verified_counts present, summarize how many schemes matched and name the top verified_scheme_names cleanly. "
            f"If intent is 'search', report how many matching schemes were found. "
            f"Citizen message: {message}\n"
            f"Verified context JSON: {json.dumps(grounding, ensure_ascii=False)}"
        )
        body = {
            "contents": [{"role": "user", "parts": [{"text": prompt}]}],
            "generationConfig": {"maxOutputTokens": 180},
        }
        try:
            payload = await self._post_generate(body, timeout=12.0)
            reply_text = (
                payload.get("candidates", [{}])[0]
                .get("content", {})
                .get("parts", [{}])[0]
                .get("text", "")
                .strip()
            )
            if reply_text:
                return reply_text
        except Exception:
            pass
        return default_reply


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
