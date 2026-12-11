import type { TranslationDictionary } from "@/lib/i18n/types";

type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

export const gu: DeepPartial<TranslationDictionary> = {
  banner: {
    notice:
      "ડેમો એપ્લિકેશન — યોજનાની માહિતી અને પાત્રતા મૂલ્યાંકન ઉદાહરણ માટે છે. અરજી કરતાં પહેલાં સત્તાવાર સરકારી પોર્ટલ પર ખાતરી કરો.",
  },
  nav: {
    categories: "શ્રેણીઓ",
    howItWorks: "આ કેવી રીતે કામ કરે છે",
    exploreSchemes: "બધી યોજનાઓ જુઓ",
    voiceAssistant: "AI વૉઇસ આસિસ્ટન્ટ",
    findSchemes: "મારા માટે યોજનાઓ શોધો",
    languageLabel: "ભાષા",
  },
  home: {
    eyebrow: "ભારતીય નાગરિક યોજના શોધ",
    heroTitle: "સરકારી લાભો તમે વિચારો છો તેના કરતાં વધુ નજીક છે.",
    heroSubtitle:
      "તમારા પરિવાર, વ્યવસાય અને જરૂરિયાત મુજબની કેન્દ્ર અને રાજ્ય સરકારની યોજનાઓ શોધો.",
    ctaPrimary: "મારા માટે યોજનાઓ શોધો",
    ctaVoice: "Schemely AI સાથે વાત કરો",
    ctaSecondary: "બધી યોજનાઓ જુઓ",
    catTitle: "જરૂરિયાત મુજબ યોજનાઓ જુઓ",
    howTitle: "Schemely કેવી રીતે કામ કરે છે",
    featuredTitle: "મુખ્ય યોજનાઓ",
  },
  categories: {
    agriculture: "ખેતી અને ખેડૂતો",
    disability: "દિવ્યાંગ સહાય",
    education: "શિક્ષણ અને શિષ્યવૃત્તિ",
    employment: "રોજગાર અને કૌશલ્ય",
    business: "વ્યવસાય અને MSME",
    finance: "નાણાકીય સમાવેશ",
    health: "આરોગ્ય અને માતૃત્વ",
    housing: "આવાસ",
    senior: "વરિષ્ઠ નાગરિકો",
    women: "મહિલા અને બાળ કલ્યાણ",
  },
  explorer: {
    title: "સરકારી યોજનાઓ શોધો",
    searchLabel: "યોજનાઓ શોધો",
    applyFilters: "ફિલ્ટર લાગુ કરો",
    clearFilters: "સાફ કરો",
    voiceSearchBtn: "વૉઇસ શોધ",
    schemeDetails: "યોજનાની વિગતો",
    centralGovt: "કેન્દ્ર સરકાર",
  },
  questionnaire: {
    title: "વ્યક્તિગત પાત્રતા તપાસ",
    stepCounterPrefix: "પગલું",
    stepCounterOf: "/",
    tabPersonal: "1. વ્યક્તિગત",
    tabEconomic: "2. આર્થિક",
    tabEducation: "3. શિક્ષણ",
    tabAdditional: "4. વધારાનું",
    tabReview: "5. સમીક્ષા",
    previous: "પાછળ",
    next: "આગળ",
    seeResults: "પરિણામો જુઓ",
  },
  results: {
    title: "તમારા માટે યોગ્ય યોજનાઓ",
    editAnswers: "જવાબો બદલો",
    likelyTitle: "પાત્ર હોવાની શક્યતા",
    possibleTitle: "વધુ માહિતી જરૂરી",
    ineligibleTitle: "પાત્ર નથી",
    whyStatus: "આ સ્થિતિ કેમ?",
    met: "પૂર્ણ.",
    unmet: "અપૂર્ણ.",
    missing: "માહિતી નથી.",
  },
  assistant: {
    title: "Schemely AI વૉઇસ આસિસ્ટન્ટ",
    micStart: "બોલવા માટે દબાવો",
    sendTranscript: "મોકલો",
    confirmAndCheck: "પુષ્ટિ કરો અને યોજનાઓ જુઓ",
    floatingLabel: "Schemely AI સાથે વાત કરો",
  },
};
