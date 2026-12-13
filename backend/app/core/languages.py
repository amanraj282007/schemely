from dataclasses import dataclass


@dataclass(frozen=True)
class LanguageSpec:
    code: str
    name: str
    native_name: str
    bcp47: str
    sarvam_code: str
    edge_voice: str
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
        edge_voice="en-IN-NeerjaExpressiveNeural",
        stt_supported=True,
        tts_model="edge-neural",
        tts_speaker="en-IN-NeerjaExpressiveNeural",
        translate_supported=True,
    ),
    LanguageSpec(
        code="hi",
        name="Hindi",
        native_name="हिन्दी",
        bcp47="hi-IN",
        sarvam_code="hi-IN",
        edge_voice="hi-IN-SwaraNeural",
        stt_supported=True,
        tts_model="edge-neural",
        tts_speaker="hi-IN-SwaraNeural",
        translate_supported=True,
    ),
    LanguageSpec(
        code="te",
        name="Telugu",
        native_name="తెలుగు",
        bcp47="te-IN",
        sarvam_code="te-IN",
        edge_voice="te-IN-ShrutiNeural",
        stt_supported=True,
        tts_model="edge-neural",
        tts_speaker="te-IN-ShrutiNeural",
        translate_supported=True,
        notes="Serves Andhra Pradesh and Telangana",
    ),
    LanguageSpec(
        code="kn",
        name="Kannada",
        native_name="ಕನ್ನಡ",
        bcp47="kn-IN",
        sarvam_code="kn-IN",
        edge_voice="kn-IN-SapnaNeural",
        stt_supported=True,
        tts_model="edge-neural",
        tts_speaker="kn-IN-SapnaNeural",
        translate_supported=True,
    ),
    LanguageSpec(
        code="mr",
        name="Marathi",
        native_name="मराठी",
        bcp47="mr-IN",
        sarvam_code="mr-IN",
        edge_voice="mr-IN-AarohiNeural",
        stt_supported=True,
        tts_model="edge-neural",
        tts_speaker="mr-IN-AarohiNeural",
        translate_supported=True,
    ),
    LanguageSpec(
        code="ta",
        name="Tamil",
        native_name="தமிழ்",
        bcp47="ta-IN",
        sarvam_code="ta-IN",
        edge_voice="ta-IN-PallaviNeural",
        stt_supported=True,
        tts_model="edge-neural",
        tts_speaker="ta-IN-PallaviNeural",
        translate_supported=True,
    ),
    LanguageSpec(
        code="bn",
        name="Bengali",
        native_name="বাংলা",
        bcp47="bn-IN",
        sarvam_code="bn-IN",
        edge_voice="bn-IN-TanishaaNeural",
        stt_supported=True,
        tts_model="edge-neural",
        tts_speaker="bn-IN-TanishaaNeural",
        translate_supported=True,
    ),
    LanguageSpec(
        code="ml",
        name="Malayalam",
        native_name="മലയാളം",
        bcp47="ml-IN",
        sarvam_code="ml-IN",
        edge_voice="ml-IN-SobhanaNeural",
        stt_supported=True,
        tts_model="edge-neural",
        tts_speaker="ml-IN-SobhanaNeural",
        translate_supported=True,
    ),
    LanguageSpec(
        code="gu",
        name="Gujarati",
        native_name="ગુજરાતી",
        bcp47="gu-IN",
        sarvam_code="gu-IN",
        edge_voice="gu-IN-DhwaniNeural",
        stt_supported=True,
        tts_model="edge-neural",
        tts_speaker="gu-IN-DhwaniNeural",
        translate_supported=True,
    ),
    LanguageSpec(
        code="pa",
        name="Punjabi",
        native_name="ਪੰਜਾਬੀ",
        bcp47="pa-IN",
        sarvam_code="pa-IN",
        edge_voice="hi-IN-SwaraNeural",
        stt_supported=True,
        tts_model="edge-neural",
        tts_speaker="hi-IN-SwaraNeural",
        translate_supported=True,
        notes="Uses Indian neural voice fallback when Sarvam key is unset",
    ),
    LanguageSpec(
        code="or",
        name="Odia",
        native_name="ଓଡ଼ିଆ",
        bcp47="or-IN",
        sarvam_code="od-IN",
        edge_voice="hi-IN-SwaraNeural",
        stt_supported=True,
        tts_model="edge-neural",
        tts_speaker="hi-IN-SwaraNeural",
        translate_supported=True,
        notes="Uses Indian neural voice fallback when Sarvam key is unset",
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
