export type LocaleCode =
  | "en"
  | "hi"
  | "te"
  | "kn"
  | "mr"
  | "ta"
  | "bn"
  | "ml"
  | "gu"
  | "pa"
  | "or";

export interface LanguageOption {
  code: LocaleCode;
  name: string;
  nativeName: string;
  bcp47: string;
  regionHint?: string;
}

export const LANGUAGES: LanguageOption[] = [
  { code: "en", name: "English", nativeName: "English", bcp47: "en-IN" },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी", bcp47: "hi-IN" },
  {
    code: "te",
    name: "Telugu",
    nativeName: "తెలుగు",
    bcp47: "te-IN",
    regionHint: "AP & Telangana",
  },
  { code: "kn", name: "Kannada", nativeName: "ಕನ್ನಡ", bcp47: "kn-IN" },
  { code: "mr", name: "Marathi", nativeName: "मराठी", bcp47: "mr-IN" },
  { code: "ta", name: "Tamil", nativeName: "தமிழ்", bcp47: "ta-IN" },
  { code: "bn", name: "Bengali", nativeName: "বাংলা", bcp47: "bn-IN" },
  { code: "ml", name: "Malayalam", nativeName: "മലയാളം", bcp47: "ml-IN" },
  { code: "gu", name: "Gujarati", nativeName: "ગુજરાતી", bcp47: "gu-IN" },
  { code: "pa", name: "Punjabi", nativeName: "ਪੰਜਾਬੀ", bcp47: "pa-IN" },
  { code: "or", name: "Odia", nativeName: "ଓଡ଼ିଆ", bcp47: "or-IN" },
];

export const DEFAULT_LOCALE: LocaleCode = "en";

export function isValidLocale(code: string | null | undefined): code is LocaleCode {
  return Boolean(code && LANGUAGES.some((item) => item.code === code));
}

export function getLanguageOption(code: LocaleCode): LanguageOption {
  return LANGUAGES.find((item) => item.code === code) || LANGUAGES[0];
}
