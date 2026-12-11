from dataclasses import dataclass


@dataclass(frozen=True)
class LanguageSpec:
    code: str
    name: str
    native_name: str
    bcp47: str
    sarvam_code: str
    stt_supported: bool
    tts_model: str
    tts_speaker: str
    translate_supported: bool
    notes: str = ""


SUPPORTED_LANGUAGES: tuple[LanguageSpec, ...] = (
    LanguageSpec(
        code="en",
        name="English",
        native_name="English",
        bcp47="en-IN",
        sarvam_code="en-IN",
        stt_supported=True,
        tts_model="bulbul:v4-flash",
        tts_speaker="simran_en_customer",
        translate_supported=True,
    ),
    LanguageSpec(
        code="hi",
        name="Hindi",
        native_name="हिन्दी",
        bcp47="hi-IN",
        sarvam_code="hi-IN",
        stt_supported=True,
        tts_model="bulbul:v4-flash",
        tts_speaker="kavya_hi_conversational",
        translate_supported=True,
    ),
    LanguageSpec(
        code="te",
        name="Telugu",
        native_name="తెలుగు",
        bcp47="te-IN",
        sarvam_code="te-IN",
        stt_supported=True,
        tts_model="bulbul:v4-flash",
        tts_speaker="priya",
        translate_supported=True,
        notes="Serves Andhra Pradesh and Telangana",
    ),
    LanguageSpec(
        code="kn",
        name="Kannada",
        native_name="ಕನ್ನಡ",
        bcp47="kn-IN",
        sarvam_code="kn-IN",
        stt_supported=True,
        tts_model="bulbul:v4-flash",
        tts_speaker="priya",
        translate_supported=True,
    ),
    LanguageSpec(
        code="mr",
        name="Marathi",
        native_name="मराठी",
        bcp47="mr-IN",
        sarvam_code="mr-IN",
        stt_supported=True,
        tts_model="bulbul:v4-flash",
        tts_speaker="priya",
        translate_supported=True,
    ),
    LanguageSpec(
        code="ta",
        name="Tamil",
        native_name="தமிழ்",
        bcp47="ta-IN",
        sarvam_code="ta-IN",
        stt_supported=True,
        tts_model="bulbul:v4-flash",
        tts_speaker="priya",
        translate_supported=True,
    ),
    LanguageSpec(
        code="bn",
        name="Bengali",
        native_name="বাংলা",
        bcp47="bn-IN",
        sarvam_code="bn-IN",
        stt_supported=True,
        tts_model="bulbul:v4-flash",
        tts_speaker="priya",
        translate_supported=True,
    ),
    LanguageSpec(
        code="ml",
        name="Malayalam",
        native_name="മലയാളം",
        bcp47="ml-IN",
        sarvam_code="ml-IN",
        stt_supported=True,
        tts_model="bulbul:v3",
        tts_speaker="priya",
        translate_supported=True,
        notes="Uses bulbul:v3 speaker until dedicated v4-flash personas are added",
    ),
    LanguageSpec(
        code="gu",
        name="Gujarati",
        native_name="ગુજરાતી",
        bcp47="gu-IN",
        sarvam_code="gu-IN",
        stt_supported=True,
        tts_model="bulbul:v4-flash",
        tts_speaker="priya",
        translate_supported=True,
    ),
    LanguageSpec(
        code="pa",
        name="Punjabi",
        native_name="ਪੰਜਾਬੀ",
        bcp47="pa-IN",
        sarvam_code="pa-IN",
        stt_supported=True,
        tts_model="bulbul:v4-flash",
        tts_speaker="priya",
        translate_supported=True,
    ),
    LanguageSpec(
        code="or",
        name="Odia",
        native_name="ଓଡ଼ିଆ",
        bcp47="or-IN",
        sarvam_code="od-IN",
        stt_supported=True,
        tts_model="bulbul:v3",
        tts_speaker="priya",
        translate_supported=True,
        notes="Uses Sarvam code od-IN with bulbul:v3",
    ),
)

LANGUAGE_BY_CODE: dict[str, LanguageSpec] = {
    lang.code: lang for lang in SUPPORTED_LANGUAGES
}

SARVAM_TO_LOCALE: dict[str, str] = {
    **{lang.sarvam_code.lower(): lang.code for lang in SUPPORTED_LANGUAGES},
    **{lang.bcp47.lower(): lang.code for lang in SUPPORTED_LANGUAGES},
    "or-in": "or",
}


def resolve_language(code: str | None) -> LanguageSpec:
    if not code:
        return LANGUAGE_BY_CODE["en"]
    cleaned = code.strip().lower()
    if cleaned in LANGUAGE_BY_CODE:
        return LANGUAGE_BY_CODE[cleaned]
    if cleaned in SARVAM_TO_LOCALE:
        return LANGUAGE_BY_CODE[SARVAM_TO_LOCALE[cleaned]]
    short = cleaned.split("-")[0]
    return LANGUAGE_BY_CODE.get(short, LANGUAGE_BY_CODE["en"])
