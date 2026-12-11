import type { TranslationDictionary } from "@/lib/i18n/types";

type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

export const ml: DeepPartial<TranslationDictionary> = {
  banner: {
    notice:
      "ഡെമോ ആപ്ലിക്കേഷൻ — പദ്ധതി വിവരങ്ങളും യോഗ്യതാ വിലയിരുത്തലുകളും ഉദാഹരണത്തിനാണ്. അപേക്ഷിക്കുന്നതിന് മുമ്പ് ഔദ്യോഗിക സർക്കാർ പോർട്ടലുകളിൽ ഉറപ്പാക്കുക.",
  },
  nav: {
    categories: "വിഭാഗങ്ങൾ",
    howItWorks: "പ്രവർത്തനരീതി",
    exploreSchemes: "എല്ലാ പദ്ധതികളും",
    voiceAssistant: "AI വോയ്‌സ് അസിസ്റ്റന്റ്",
    findSchemes: "എനിക്ക് അനുയോജ്യമായവ കണ്ടെത്തുക",
    languageLabel: "ഭാഷ",
  },
  home: {
    eyebrow: "ഇന്ത്യൻ പൗര പദ്ധതി കണ്ടെത്തൽ",
    heroTitle: "സർക്കാർ ആനുകൂല്യങ്ങൾ നിങ്ങൾ കരുതുന്നതിനേക്കാൾ അടുത്താണ്.",
    heroSubtitle:
      "നിങ്ങളുടെ കുടുംബത്തിനും തൊഴിലിനും അനുയോജ്യമായ കേന്ദ്ര-സംസ്ഥാന ക്ഷേമ പദ്ധതികൾ കണ്ടെത്തൂ.",
    ctaPrimary: "പദ്ധതികൾ കണ്ടെത്തുക",
    ctaVoice: "Schemely AI-യോട് സംസാരിക്കുക",
    ctaSecondary: "എല്ലാ പദ്ധതികളും",
    catTitle: "ആവശ്യമനുസരിച്ച് പദ്ധതികൾ കാണുക",
    howTitle: "Schemely എങ്ങനെ പ്രവർത്തിക്കുന്നു",
    featuredTitle: "പ്രധാന പദ്ധതികൾ",
  },
  categories: {
    agriculture: "കൃഷിയും കർഷകരും",
    disability: "ഭിന്നശേഷി സഹായം",
    education: "വിദ്യാഭ്യാസവും സ്കോളർഷിപ്പും",
    employment: "തൊഴിലും നൈപുണ്യവും",
    business: "ബിസിനസും MSME-യും",
    finance: "സാമ്പത്തിക ഉൾപ്പെടുത്തൽ",
    health: "ആരോഗ്യവും മാതൃത്വവും",
    housing: "ഭവന നിർമ്മാണം",
    senior: "മുതിർന്ന പൗരന്മാർ",
    women: "വനിതാ-ശിശു ക്ഷേമം",
  },
  explorer: {
    title: "സർക്കാർ പദ്ധതികൾ തിരയുക",
    searchLabel: "പദ്ധതികൾ തിരയുക",
    applyFilters: "ഫിൽട്ടർ നൽകുക",
    clearFilters: "മായ്ക്കുക",
    voiceSearchBtn: "ശബ്ദ തിരയൽ",
    schemeDetails: "പദ്ധതി വിവരങ്ങൾ",
    centralGovt: "കേന്ദ്ര സർക്കാർ",
  },
  questionnaire: {
    title: "വ്യക്തിഗത യോഗ്യതാ പരിശോധന",
    stepCounterPrefix: "ഘട്ടം",
    stepCounterOf: "/",
    tabPersonal: "1. വ്യക്തിഗതം",
    tabEconomic: "2. സാമ്പത്തികം",
    tabEducation: "3. വിദ്യാഭ്യാസം",
    tabAdditional: "4. അധിക വിവരങ്ങൾ",
    tabReview: "5. അവലോകനം",
    previous: "മുമ്പത്തെ",
    next: "അടുത്തത്",
    seeResults: "ഫലം കാണുക",
  },
  results: {
    title: "നിങ്ങൾക്ക് അനുയോജ്യമായ പദ്ധതികൾ",
    editAnswers: "ഉത്തരങ്ങൾ മാറ്റുക",
    likelyTitle: "യോഗ്യതയ്ക്ക് സാധ്യത",
    possibleTitle: "കൂടുതൽ വിവരങ്ങൾ വേണം",
    ineligibleTitle: "യോഗ്യമല്ല",
    whyStatus: "എന്തുകൊണ്ട് ഈ നില?",
    met: "പൂർത്തിയായി.",
    unmet: "പൂർത്തിയായില്ല.",
    missing: "വിവരം ലഭ്യമല്ല.",
  },
  assistant: {
    title: "Schemely AI വോയ്‌സ് അസിസ്റ്റന്റ്",
    micStart: "സംസാരിക്കാൻ അമർത്തുക",
    sendTranscript: "അയയ്ക്കുക",
    confirmAndCheck: "സ്ഥിരീകരിച്ച് പദ്ധതികൾ കാണുക",
    floatingLabel: "Schemely AI-യോട് സംസാരിക്കുക",
  },
};
