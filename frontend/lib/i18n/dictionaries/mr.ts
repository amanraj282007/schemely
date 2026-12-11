import type { TranslationDictionary } from "@/lib/i18n/types";

type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

export const mr: DeepPartial<TranslationDictionary> = {
  banner: {
    notice:
      "डेमो अ‍ॅप्लिकेशन — योजनांची माहिती व पात्रता तपासणी उदाहरणासाठी आहे. अर्ज करण्यापूर्वी अधिकृत सरकारी पोर्टलवर खात्री करा.",
  },
  nav: {
    categories: "श्रेण्या",
    howItWorks: "हे कसे कार्य करते",
    exploreSchemes: "सर्व योजना पहा",
    voiceAssistant: "AI व्हॉइस असिस्टंट",
    findSchemes: "माझ्यासाठी योजना शोधा",
    languageLabel: "भाषा",
  },
  home: {
    eyebrow: "भारतीय नागरिक योजना शोध",
    heroTitle: "सरकारी लाभ तुमच्या कल्पनेपेक्षा अधिक जवळ आहेत.",
    heroSubtitle:
      "तुमच्या कुटुंब, व्यवसाय आणि गरजेनुसार केंद्र व राज्य सरकारच्या योजना शोधा. मराठीत बोला किंवा पाच सोप्या प्रश्नांची उत्तरे द्या.",
    ctaPrimary: "माझ्यासाठी योजना शोधा",
    ctaVoice: "Schemely AI शी बोला",
    ctaSecondary: "सर्व योजना पहा",
    catTitle: "गरजेनुसार योजना पहा",
    howTitle: "Schemely कसे कार्य करते",
    featuredTitle: "प्रमुख योजना",
  },
  categories: {
    agriculture: "शेती व शेतकरी",
    disability: "दिव्यांग सहाय्य",
    education: "शिक्षण व शिष्यवृत्ती",
    employment: "रोजगार व कौशल्य",
    business: "व्यवसाय व MSME",
    finance: "आर्थिक समावेश",
    health: "आरोग्य व मातृत्व",
    housing: "घरकुल योजना",
    senior: "ज्येष्ठ नागरिक",
    women: "महिला व बाल कल्याण",
  },
  explorer: {
    title: "सरकारी योजना शोधा",
    searchLabel: "योजना शोधा",
    applyFilters: "फिल्टर लावा",
    clearFilters: "फिल्टर काढा",
    voiceSearchBtn: "बोलून शोधा",
    schemeDetails: "योजनेचा तपशील",
    centralGovt: "केंद्र सरकार",
  },
  questionnaire: {
    title: "वैयक्तिक पात्रता तपासणी",
    stepCounterPrefix: "टप्पा",
    stepCounterOf: "पैकी",
    tabPersonal: "1. वैयक्तिक",
    tabEconomic: "2. आर्थिक",
    tabEducation: "3. शिक्षण",
    tabAdditional: "4. अतिरिक्त",
    tabReview: "5. पडताळणी",
    previous: "मागील",
    next: "पुढील",
    seeResults: "माझे निकाल पहा",
  },
  results: {
    title: "तुमच्यासाठी योग्य योजना",
    editAnswers: "उत्तरे बदला",
    likelyTitle: "पात्र असण्याची शक्यता",
    possibleTitle: "अधिक माहिती आवश्यक",
    ineligibleTitle: "पात्र नाही",
    whyStatus: "ही स्थिती का?",
    met: "पूर्ण.",
    unmet: "अपूर्ण.",
    missing: "माहिती नाही.",
  },
  assistant: {
    title: "Schemely AI व्हॉइस असिस्टंट",
    micStart: "बोलण्यासाठी दाबा",
    sendTranscript: "पाठवा",
    confirmAndCheck: "पुष्टी करा आणि योजना पहा",
    floatingLabel: "Schemely AI शी बोला",
  },
};
