from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.catalog import EligibilityOut, SchemeSummary


class VoiceMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(max_length=1500)


class ConverseRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    message: str = Field(min_length=1, max_length=1500)
    language: str = Field(default="en", max_length=16)
    profile: dict[str, object] = Field(default_factory=dict)
    confirmed: bool = False
    history: list[VoiceMessage] = Field(default_factory=list, max_length=20)


class SearchFiltersOut(BaseModel):
    q: str = ""
    category: str | None = None
    state: str | None = None
    level: Literal["central", "state"] | None = None


class ConverseResponse(BaseModel):
    reply: str
    detected_language: str
    intent: Literal["eligibility", "search", "clarify"]
    user_name: str | None = None
    extracted_profile: dict[str, object]
    newly_extracted: dict[str, object]
    missing_fields: list[str]
    ready_for_confirmation: bool
    search_filters: SearchFiltersOut | None = None
    search_results: list[SchemeSummary] | None = None
    recommendations: EligibilityOut | None = None
    provider: str


class SpeakRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    text: str = Field(min_length=1, max_length=1500)
    language: str = Field(default="en", max_length=16)


class SpeakResponse(BaseModel):
    audio_base64: str | None = None
    content_type: str = "audio/wav"
    model: str | None = None
    speaker: str | None = None
    provider: str
    fallback_to_browser: bool = False
    detail: str | None = None


class TranscribeResponse(BaseModel):
    transcript: str
    detected_language: str
    provider: str
    mode: str
    fallback_recommended: bool = False
    detail: str | None = None
