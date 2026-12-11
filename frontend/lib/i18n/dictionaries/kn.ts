import type { TranslationDictionary } from "@/lib/i18n/types";

type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

export const kn: DeepPartial<TranslationDictionary> = {
  banner: {
    notice:
      "ಡೆಮೋ ಅಪ್ಲಿಕೇಶನ್ — ಯೋಜನೆಯ ಮಾಹಿತಿ ಮತ್ತು ಅರ್ಹತಾ ಮೌಲ್ಯಮಾಪನಗಳು ಉದಾಹರಣೆಗಾಗಿ ಮಾತ್ರ. ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ಮೊದಲು ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಮೂಲಗಳಿಂದ ಪರಿಶೀಲಿಸಿ.",
  },
  nav: {
    categories: "ವರ್ಗಗಳು",
    howItWorks: "ಇದು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ",
    exploreSchemes: "ಎಲ್ಲಾ ಯೋಜನೆಗಳನ್ನು ನೋಡಿ",
    voiceAssistant: "AI ಧ್ವನಿ ಸಹಾಯಕ",
    findSchemes: "ನನಗಾಗಿ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ",
    languageLabel: "ಭಾಷೆ",
  },
  home: {
    eyebrow: "ಭಾರತೀಯ ನಾಗರಿಕ ಯೋಜನೆ ಅನ್ವೇಷಣೆ",
    heroTitle: "ಸರ್ಕಾರಿ ಸೌಲಭ್ಯಗಳು ನೀವು ಅಂದುಕೊಂಡಿದ್ದಕ್ಕಿಂತ ಹತ್ತಿರದಲ್ಲಿವೆ.",
    heroSubtitle:
      "ನಿಮ್ಮ ಕುಟುಂಬ, ಉದ್ಯೋಗ ಮತ್ತು ಅಗತ್ಯಗಳಿಗೆ ತಕ್ಕ ಕೇಂದ್ರ ಮತ್ತು ರಾಜ್ಯ ಕಲ್ಯಾಣ ಯೋಜನೆಗಳನ್ನು ಅನ್ವೇಷಿಸಿ. ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ಮಾತನಾಡಿ ಅಥವಾ ಐದು ಸರಳ ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿ.",
    ctaPrimary: "ನನಗಾಗಿ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ",
    ctaVoice: "Schemely AI ಜೊತೆ ಮಾತನಾಡಿ",
    ctaSecondary: "ಎಲ್ಲಾ ಯೋಜನೆಗಳನ್ನು ನೋಡಿ",
    catTitle: "ಅಗತ್ಯಕ್ಕೆ ತಕ್ಕಂತೆ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ",
    howTitle: "Schemely ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ",
    featuredTitle: "ಪ್ರಮುಖ ಯೋಜನೆಗಳು",
  },
  categories: {
    agriculture: "ಕೃಷಿ ಮತ್ತು ರೈತರು",
    disability: "ಅಂಗವಿಕಲರ ನೆರವು",
    education: "ಶಿಕ್ಷಣ ಮತ್ತು ವಿದ್ಯಾರ್ಥಿವೇತನ",
    employment: "ಉದ್ಯೋಗ ಮತ್ತು ಕೌಶಲ್ಯ",
    business: "ವ್ಯವಹಾರ ಮತ್ತು MSME",
    finance: "ಆರ್ಥಿಕ ಸೇರ್ಪಡೆ",
    health: "ಆರೋಗ್ಯ ಮತ್ತು ಮಾತೃತ್ವ",
    housing: "ವಸತಿ",
    senior: "ಹಿರಿಯ ನಾಗರಿಕರು",
    women: "ಮಹಿಳಾ ಮತ್ತು ಮಕ್ಕಳ ಕಲ್ಯಾಣ",
  },
  explorer: {
    title: "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ಅನ್ವೇಷಿಸಿ",
    searchLabel: "ಯोजनाಗಳನ್ನು ಹುಡುಕಿ",
    applyFilters: "ಫಿಲ್ಟರ್ ಅನ್ವಯಿಸಿ",
    clearFilters: "ತೆರವುಗೊಳಿಸಿ",
    voiceSearchBtn: "ಧ್ವನಿ ಹುಡುಕಾಟ",
    schemeDetails: "ಯೋಜನೆಯ ವಿವರಗಳು",
    centralGovt: "ಕೇಂದ್ರ ಸರ್ಕಾರ",
  },
  questionnaire: {
    title: "ವೈಯಕ್ತಿಕ ಅರ್ಹತಾ ಪರಿಶೀಲನೆ",
    stepCounterPrefix: "ಹಂತ",
    stepCounterOf: "/",
    tabPersonal: "1. ವೈಯಕ್ತಿಕ",
    tabEconomic: "2. ಆರ್ಥಿಕ",
    tabEducation: "3. ಶಿಕ್ಷಣ",
    tabAdditional: "4. ಹೆಚ್ಚುವರಿ",
    tabReview: "5. ಪರಿಶೀಲನೆ",
    previous: "ಹಿಂದಿನದು",
    next: "ಮುಂದೆ",
    seeResults: "ಫಲಿತಾಂಶ ನೋಡಿ",
  },
  results: {
    title: "ನಿಮಗೆ ಹೊಂದಿಕೆಯಾಗುವ ಯೋಜನೆಗಳು",
    editAnswers: "ಉತ್ತರಗಳನ್ನು ಬದಲಿಸಿ",
    likelyTitle: "ಅರ್ಹರಾಗುವ ಸಾಧ್ಯತೆ",
    possibleTitle: "ಹೆಚ್ಚಿನ ಮಾಹಿತಿ ಅಗತ್ಯವಿದೆ",
    ineligibleTitle: "ಅರ್ಹರಲ್ಲ",
    whyStatus: "ಈ ಸ್ಥಿತಿ ಏಕೆ?",
    met: "ಪೂರ್ಣಗೊಂಡಿದೆ.",
    unmet: "ಪೂರ್ಣಗೊಂಡಿಲ್ಲ.",
    missing: "ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ.",
  },
  assistant: {
    title: "Schemely AI ಧ್ವನಿ ಸಹಾಯಕ",
    micStart: "ಮಾತನಾಡಲು ಒತ್ತಿರಿ",
    sendTranscript: "ಕಳುಹಿಸಿ",
    confirmAndCheck: "ಖಚಿತಪಡಿಸಿ ಮತ್ತು ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ",
    floatingLabel: "Schemely AI ಜೊತೆ ಮಾತನಾಡಿ",
  },
};
