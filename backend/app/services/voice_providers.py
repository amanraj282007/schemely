from __future__ import annotations

import asyncio
from collections import defaultdict, deque
import json
import os
import time
from typing import Any

import httpx

from app.core.languages import LanguageSpec, resolve_language


class SlidingWindowLimiter:
    """In-memory per-IP sliding-window rate limiter for voice/AI endpoints."""

    def __init__(self, max_requests: int = 30, window_seconds: int = 60):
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
    name: str = "fallback"

    @property
    def configured(self) -> bool:
        return False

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

    async def translate(
        self, text: str, source_code: str, target_code: str
    ) -> str:
        return text

    async def extract_structured_profile(
        self, message: str, language_code: str, current_profile: dict[str, Any]
    ) -> dict[str, Any] | None:
        return None


class SarvamVoiceProvider(VoiceProvider):
    """Sarvam AI voice & multilingual provider (Saaras v4, Bulbul v4 Flash/v3, Translate)."""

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
        # Primary attempt using verified model for the language (v4-flash or v3 for ml/or)
        attempts = [
            (lang.tts_model, lang.tts_speaker),
            ("bulbul:v3", "priya"),
        ]
        last_error: str | None = None
        async with httpx.AsyncClient(timeout=20.0) as client:
            for model, speaker in attempts:
                body = {
                    "text": clipped,
                    "language_code": lang.sarvam_code,
                    "model": model,
                    "speaker": speaker,
                }
                resp = await client.post(
                    f"{self.BASE_URL}/text-to-speech",
                    headers={**self._headers(), "Content-Type": "application/json"},
                    json=body,
                )
                if resp.is_success:
                    payload = resp.json()
                    audios = payload.get("audios") or []
                    if audios:
                        return {
                            "audio_base64": audios[0],
                            "content_type": "audio/wav",
                            "model": model,
                            "speaker": speaker,
                            "provider": self.name,
                            "fallback_to_browser": False,
                        }
                last_error = f"HTTP {resp.status_code}"
                if resp.status_code != 400:
                    break

        return {
            "audio_base64": None,
            "content_type": "audio/wav",
            "model": None,
            "speaker": None,
            "provider": "fallback",
            "fallback_to_browser": True,
            "detail": f"Sarvam TTS unavailable ({last_error or 'no audio returned'}). Using browser speech fallback.",
        }

    async def translate(
        self, text: str, source_code: str, target_code: str
    ) -> str:
        src = "auto" if source_code == "auto" else resolve_language(source_code).sarvam_code
        tgt = resolve_language(target_code).sarvam_code
        if src == tgt:
            return text
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.post(
                f"{self.BASE_URL}/translate",
                headers={**self._headers(), "Content-Type": "application/json"},
                json={
                    "input": text[:1900],
                    "source_language_code": src,
                    "target_language_code": tgt,
                    "model": "sarvam-translate:v1",
                },
            )
            if resp.is_success:
                data = resp.json()
                translated = data.get("translated_text")
                if isinstance(translated, str) and translated.strip():
                    return translated.strip()
        return text

    async def extract_structured_profile(
        self, message: str, language_code: str, current_profile: dict[str, Any]
    ) -> dict[str, Any] | None:
        system_prompt = (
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
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.post(
                f"{self.BASE_URL}/v2/chat/completions",
                headers={**self._headers(), "Content-Type": "application/json"},
                json={
                    "model": "sarvam-105b",
                    "temperature": 0,
                    "response_format": {"type": "json_object"},
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {
                            "role": "user",
                            "content": f"Language: {language_code}\nCurrent known profile: {json.dumps(current_profile)}\nCitizen message: {message}",
                        },
                    ],
                },
            )
            if resp.is_success:
                content = (
                    resp.json()
                    .get("choices", [{}])[0]
                    .get("message", {})
                    .get("content", "")
                )
                parsed = json.loads(content)
                if isinstance(parsed, dict):
                    return parsed
        return None


class ElevenLabsVoiceProvider(VoiceProvider):
    """Optional ElevenLabs TTS provider when VOICE_PROVIDER=elevenlabs and ELEVENLABS_API_KEY is set."""

    name = "elevenlabs"

    def __init__(self, api_key: str, voice_id: str | None = None):
        self._api_key = api_key
        self._voice_id = voice_id or os.getenv(
            "ELEVENLABS_VOICE_ID", "21m00Tcm4TlvDq8ikWAM"
        )

    @property
    def configured(self) -> bool:
        return bool(self._api_key)

    async def synthesize(self, text: str, lang: LanguageSpec) -> dict[str, Any]:
        import base64

        async with httpx.AsyncClient(timeout=20.0) as client:
            resp = await client.post(
                f"https://api.elevenlabs.io/v1/text-to-speech/{self._voice_id}",
                headers={
                    "xi-api-key": self._api_key,
                    "Content-Type": "application/json",
                },
                json={
                    "text": text[:1200],
                    "model_id": "eleven_multilingual_v2",
                },
            )
            if resp.is_success:
                return {
                    "audio_base64": base64.b64encode(resp.content).decode("ascii"),
                    "content_type": "audio/mpeg",
                    "model": "eleven_multilingual_v2",
                    "speaker": self._voice_id,
                    "provider": self.name,
                    "fallback_to_browser": False,
                }
        return {
            "audio_base64": None,
            "content_type": "audio/mpeg",
            "model": None,
            "speaker": None,
            "provider": "fallback",
            "fallback_to_browser": True,
            "detail": "ElevenLabs TTS unavailable; using browser speech fallback.",
        }

    async def transcribe(self, *args, **kwargs) -> dict[str, Any]:
        return {
            "transcript": "",
            "detected_language": "en",
            "provider": "fallback",
            "mode": "transcribe",
            "fallback_recommended": True,
            "detail": "STT requires Sarvam AI or browser Web Speech fallback.",
        }


class FallbackVoiceProvider(VoiceProvider):
    """Graceful fallback when no external voice API key is configured."""

    name = "fallback"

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
            "provider": self.name,
            "mode": mode,
            "fallback_recommended": True,
            "detail": "SARVAM_API_KEY is not configured on the backend. Use browser microphone speech recognition or text input.",
        }

    async def synthesize(self, text: str, lang: LanguageSpec) -> dict[str, Any]:
        return {
            "audio_base64": None,
            "content_type": "audio/wav",
            "model": None,
            "speaker": None,
            "provider": self.name,
            "fallback_to_browser": True,
            "detail": "SARVAM_API_KEY is not configured on the backend. Browser speech synthesis can speak this response.",
        }


def get_voice_provider() -> VoiceProvider:
    preferred = os.getenv("VOICE_PROVIDER", "sarvam").strip().lower()
    sarvam_key = os.getenv("SARVAM_API_KEY", "").strip()
    eleven_key = os.getenv("ELEVENLABS_API_KEY", "").strip()

    if preferred == "elevenlabs" and eleven_key:
        return ElevenLabsVoiceProvider(eleven_key)
    if sarvam_key:
        return SarvamVoiceProvider(sarvam_key)
    if eleven_key:
        return ElevenLabsVoiceProvider(eleven_key)
    return FallbackVoiceProvider()
