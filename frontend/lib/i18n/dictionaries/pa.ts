import type { TranslationDictionary } from "@/lib/i18n/types";

type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

export const pa: DeepPartial<TranslationDictionary> = {
  banner: {
    notice:
      "ਡੈਮੋ ਐਪ — ਸਕੀਮ ਦੀ ਜਾਣਕਾਰੀ ਅਤੇ ਯੋਗਤਾ ਅਨੁਮਾਨ ਸਿਰਫ਼ ਉਦਾਹਰਣ ਲਈ ਹਨ। ਅਰਜ਼ੀ ਦੇਣ ਤੋਂ ਪਹਿਲਾਂ ਸਰਕਾਰੀ ਪੋਰਟਲ 'ਤੇ ਪੁਸ਼ਟੀ ਕਰੋ।",
  },
  nav: {
    categories: "ਸ਼੍ਰੇਣੀਆਂ",
    howItWorks: "ਇਹ ਕਿਵੇਂ ਕੰਮ ਕਰਦਾ ਹੈ",
    exploreSchemes: "ਸਾਰੀਆਂ ਸਕੀਮਾਂ ਦੇਖੋ",
    voiceAssistant: "AI ਵੌਇਸ ਸਹਾਇਕ",
    findSchemes: "ਮੇਰੇ ਲਈ ਸਕੀਮਾਂ ਲੱਭੋ",
    languageLabel: "ਭਾਸ਼ਾ",
  },
  home: {
    eyebrow: "ਭਾਰਤੀ ਨਾਗਰਿਕ ਸਕੀਮ ਖੋਜ",
    heroTitle: "ਸਰਕਾਰੀ ਲਾਭ ਤੁਹਾਡੀ ਸੋਚ ਨਾਲੋਂ ਵੱਧ ਨੇੜੇ ਹਨ।",
    heroSubtitle:
      "ਆਪਣੇ ਪਰਿਵਾਰ, ਕਿੱਤੇ ਅਤੇ ਲੋੜ ਮੁਤਾਬਕ ਕੇਂਦਰ ਅਤੇ ਰਾਜ ਸਰਕਾਰ ਦੀਆਂ ਭਲਾਈ ਸਕੀਮਾਂ ਲੱਭੋ।",
    ctaPrimary: "ਮੇਰੇ ਲਈ ਸਕੀਮਾਂ ਲੱਭੋ",
    ctaVoice: "Schemely AI ਨਾਲ ਗੱਲ ਕਰੋ",
    ctaSecondary: "ਸਾਰੀਆਂ ਸਕੀਮਾਂ ਦੇਖੋ",
    catTitle: "ਲੋੜ ਅਨੁਸਾਰ ਸਕੀਮਾਂ ਦੇਖੋ",
    howTitle: "Schemely ਕਿਵੇਂ ਕੰਮ ਕਰਦਾ ਹੈ",
    featuredTitle: "ਪ੍ਰਮੁੱਖ ਸਕੀਮਾਂ",
  },
  categories: {
    agriculture: "ਖੇਤੀਬਾੜੀ ਅਤੇ ਕਿਸਾਨ",
    disability: "ਦਿਵਿਆਂਗ ਸਹਾਇਤਾ",
    education: "ਸਿੱਖਿਆ ਅਤੇ ਵਜ਼ੀਫ਼ੇ",
    employment: "ਰੁਜ਼ਗਾਰ ਅਤੇ ਹੁਨਰ",
    business: "ਕਾਰੋਬਾਰ ਅਤੇ MSME",
    finance: "ਵਿੱਤੀ ਸ਼ਮੂਲੀਅਤ",
    health: "ਸਿਹਤ ਅਤੇ ਜਣੇਪਾ",
    housing: "ਰਿਹਾਇਸ਼",
    senior: "ਬਜ਼ੁਰਗ ਨਾਗਰਿਕ",
    women: "ਮਹਿਲਾ ਅਤੇ ਬਾਲ ਭਲਾਈ",
  },
  explorer: {
    title: "ਸਰਕਾਰੀ ਸਕੀਮਾਂ ਖੋਜੋ",
    searchLabel: "ਸਕੀਮਾਂ ਲੱਭੋ",
    applyFilters: "ਫ਼ਿਲਟਰ ਲਾਗੂ ਕਰੋ",
    clearFilters: "ਸਾਫ਼ ਕਰੋ",
    voiceSearchBtn: "ਆਵਾਜ਼ ਖੋਜ",
    schemeDetails: "ਸਕੀਮ ਵੇਰਵੇ",
    centralGovt: "ਕੇਂਦਰ ਸਰਕਾਰ",
  },
  questionnaire: {
    title: "ਨਿੱਜੀ ਯੋਗਤਾ ਜਾਂਚ",
    stepCounterPrefix: "ਕਦਮ",
    stepCounterOf: "/",
    tabPersonal: "1. ਨਿੱਜੀ",
    tabEconomic: "2. ਆਰਥਿਕ",
    tabEducation: "3. ਸਿੱਖਿਆ",
    tabAdditional: "4. ਵਾਧੂ",
    tabReview: "5. ਸਮੀਖਿਆ",
    previous: "ਪਿਛਲਾ",
    next: "ਅਗਲਾ",
    seeResults: "ਨਤੀਜੇ ਦੇਖੋ",
  },
  results: {
    title: "ਤੁਹਾਡੇ ਲਈ ਢੁਕਵੀਆਂ ਸਕੀਮਾਂ",
    editAnswers: "ਜਵਾਬ ਬਦਲੋ",
    likelyTitle: "ਯੋਗ ਹੋਣ ਦੀ ਸੰਭਾਵਨਾ",
    possibleTitle: "ਹੋਰ ਜਾਣਕਾਰੀ ਲੋੜੀਂਦੀ",
    ineligibleTitle: "ਯੋਗ ਨਹੀਂ",
    whyStatus: "ਇਹ ਸਥਿਤੀ ਕਿਉਂ?",
    met: "ਪੂਰਾ ਹੋਇਆ।",
    unmet: "ਪੂਰਾ ਨਹੀਂ।",
    missing: "ਜਾਣਕਾਰੀ ਨਹੀਂ।",
  },
  assistant: {
    title: "Schemely AI ਵੌਇਸ ਸਹਾਇਕ",
    micStart: "ਬੋਲਣ ਲਈ ਦਬਾਓ",
    sendTranscript: "ਭੇਜੋ",
    confirmAndCheck: "ਪੁਸ਼ਟੀ ਕਰੋ ਅਤੇ ਸਕੀਮਾਂ ਦੇਖੋ",
    floatingLabel: "Schemely AI ਨਾਲ ਗੱਲ ਕਰੋ",
  },
};
