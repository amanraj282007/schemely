from typing import Annotated

import httpx
from fastapi import APIRouter, Depends, File, Form, HTTPException, Request, UploadFile
from sqlalchemy.orm import Session

from app.core.db import get_db
from app.core.languages import SUPPORTED_LANGUAGES, resolve_language
from app.schemas.voice import (
    ConverseRequest,
    ConverseResponse,
    SpeakRequest,
    SpeakResponse,
    TranscribeResponse,
)
from app.services.assistant import run_conversation_turn
from app.services.voice_providers import SlidingWindowLimiter, get_voice_provider

voice_router = APIRouter(prefix="/api/voice", tags=["voice"])
DB = Annotated[Session, Depends(get_db)]

_limiter = SlidingWindowLimiter(max_requests=40, window_seconds=60)
MAX_AUDIO_BYTES = 5 * 1024 * 1024  # 5 MB upload ceiling


def _client_key(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


async def _enforce_rate_limit(request: Request) -> None:
    if not await _limiter.allow(_client_key(request)):
        raise HTTPException(
            status_code=429,
            detail="Too many voice assistant requests. Please wait a moment and try again.",
        )


@voice_router.get("/capabilities")
def voice_capabilities(request: Request):
    provider = get_voice_provider(request.headers.get("x-gemini-key"))
    return {
        "provider": provider.name,
        "provider_configured": provider.configured,
        "tts_provider": provider.name if provider.name == "sarvam" else "edge-neural",
        "tts_configured": provider.tts_configured,
        "no_audio_retention": True,
        "languages": [
            {
                "code": lang.code,
                "name": lang.name,
                "native_name": lang.native_name,
                "bcp47": lang.bcp47,
                "edge_voice": lang.edge_voice,
                "stt_supported": lang.stt_supported,
                "tts_model": lang.tts_model,
                "translate_supported": lang.translate_supported,
                "browser_fallback": True,
                "notes": lang.notes,
            }
            for lang in SUPPORTED_LANGUAGES
        ],
    }


@voice_router.post("/transcribe", response_model=TranscribeResponse)
async def transcribe_audio(
    request: Request,
    file: UploadFile = File(...),
    language_code: str = Form("auto"),
    mode: str = Form("codemix"),
):
    await _enforce_rate_limit(request)
    audio_bytes = await file.read(MAX_AUDIO_BYTES + 1)
    if len(audio_bytes) > MAX_AUDIO_BYTES:
        raise HTTPException(
            status_code=413,
            detail="Audio clip is too large. Please keep recordings under 30 seconds (5 MB).",
        )

    provider = get_voice_provider(request.headers.get("x-gemini-key"))
    try:
        result = await provider.transcribe(
            audio_bytes=audio_bytes,
            filename=file.filename or "recording.webm",
            content_type=file.content_type or "audio/webm",
            language_code=language_code,
            mode=mode,
        )
        return TranscribeResponse(**result)
    except httpx.HTTPStatusError as exc:
        code = exc.response.status_code
        err_msg = ""
        try:
            err_msg = (
                exc.response.json().get("error", {}).get("message", "") or ""
            )[:120]
        except Exception:
            err_msg = ""
        hint = f" ({err_msg})" if err_msg else ""
        return TranscribeResponse(
            transcript="",
            detected_language=resolve_language(
                None if language_code == "auto" else language_code
            ).code,
            provider="fallback",
            mode=mode,
            fallback_recommended=True,
            detail=f"Cloud speech returned HTTP {code}{hint}. Switching to browser mic / offline Whisper AI.",
        )
    except Exception:
        return TranscribeResponse(
            transcript="",
            detected_language=resolve_language(
                None if language_code == "auto" else language_code
            ).code,
            provider="fallback",
            mode=mode,
            fallback_recommended=True,
            detail="Speech service temporarily unavailable. Please use browser microphone or offline Whisper AI.",
        )


@voice_router.post("/converse", response_model=ConverseResponse)
async def converse(payload: ConverseRequest, request: Request, db: DB):
    await _enforce_rate_limit(request)
    provider = get_voice_provider(request.headers.get("x-gemini-key"))
    return await run_conversation_turn(
        db=db,
        provider=provider,
        message=payload.message,
        language=payload.language,
        existing_profile=payload.profile,
        confirmed=payload.confirmed,
        history=payload.history,
    )


@voice_router.post("/speak", response_model=SpeakResponse)
async def speak(payload: SpeakRequest, request: Request):
    await _enforce_rate_limit(request)
    provider = get_voice_provider(request.headers.get("x-gemini-key"))
    lang = resolve_language(payload.language)
    try:
        result = await provider.synthesize(payload.text, lang)
        return SpeakResponse(**result)
    except Exception:
        return SpeakResponse(
            audio_base64=None,
            provider="fallback",
            fallback_to_browser=True,
            detail="Speech synthesis temporarily unavailable; using browser voice fallback.",
        )
