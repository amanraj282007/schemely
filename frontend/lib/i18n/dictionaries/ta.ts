import type { TranslationDictionary } from "@/lib/i18n/types";

type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

export const ta: DeepPartial<TranslationDictionary> = {
  banner: {
    notice:
      "மாதிரி செயலி — திட்டத் தகவல்களும் தகுதி மதிப்பீடுகளும் விளக்கத்திற்காக மட்டுமே. விண்ணப்பிக்கும் முன் அதிகாரப்பூர்வ அரசு தளங்களில் உறுதிப்படுத்தவும்.",
  },
  nav: {
    categories: "வகைகள்",
    howItWorks: "எப்படி செயல்படுகிறது",
    exploreSchemes: "அனைத்து திட்டங்களும்",
    voiceAssistant: "AI குரல் உதவியாளர்",
    findSchemes: "எனக்கான திட்டங்களைக் கண்டறி",
    languageLabel: "மொழி",
  },
  home: {
    eyebrow: "இந்திய குடிமக்கள் திட்டத் தேடல்",
    heroTitle: "அரசு நலத்திட்டங்கள் நீங்கள் நினைப்பதை விட அருகில் உள்ளன.",
    heroSubtitle:
      "உங்கள் குடும்பம், தொழில் மற்றும் வாழ்க்கை நிலைக்கு ஏற்ற மத்திய மற்றும் மாநில அரசுத் திட்டங்களை எளிதில் கண்டறியுங்கள்.",
    ctaPrimary: "எனக்கான திட்டங்களைக் கண்டறி",
    ctaVoice: "Schemely AI உடன் பேசுங்கள்",
    ctaSecondary: "அனைத்து திட்டங்களும்",
    catTitle: "தேவைக்கேற்ப திட்டங்களைப் பாருங்கள்",
    howTitle: "Schemely எவ்வாறு செயல்படுகிறது",
    featuredTitle: "முக்கிய திட்டங்கள்",
  },
  categories: {
    agriculture: "விவசாயம் & விவசாயிகள்",
    disability: "மாற்றுத்திறனாளி உதவி",
    education: "கல்வி & உதவித்தொகை",
    employment: "வேலைவாய்ப்பு & திறன்",
    business: "தொழில் & MSME",
    finance: "நிதி உள்ளடக்கம்",
    health: "மருத்துவம் & மகப்பேறு",
    housing: "வீட்டுவசதி",
    senior: "மூத்த குடிமக்கள்",
    women: "பெண்கள் & குழந்தைகள் நலம்",
  },
  explorer: {
    title: "அரசுத் திட்டங்களை ஆராயுங்கள்",
    searchLabel: "திட்டங்களைத் தேடுங்கள்",
    applyFilters: "வடிகட்டவும்",
    clearFilters: "அழிக்கவும்",
    voiceSearchBtn: "குரல் தேடல்",
    schemeDetails: "திட்ட விவரங்கள்",
    centralGovt: "மத்திய அரசு",
  },
  questionnaire: {
    title: "தனிப்பட்ட தகுதிச் சரிபார்ப்பு",
    stepCounterPrefix: "படி",
    stepCounterOf: "/",
    tabPersonal: "1. தனிப்பட்ட",
    tabEconomic: "2. பொருளாதாரம்",
    tabEducation: "3. கல்வி",
    tabAdditional: "4. கூடுதல்",
    tabReview: "5. சரிபார்ப்பு",
    previous: "முந்தைய",
    next: "அடுத்து",
    seeResults: "முடிவுகளைப் பார்",
  },
  results: {
    title: "உங்களுக்கான திட்டங்கள்",
    editAnswers: "பதில்களை மாற்று",
    likelyTitle: "தகுதி பெற வாய்ப்புள்ளது",
    possibleTitle: "கூடுதல் தகவல் தேவை",
    ineligibleTitle: "தகுதியில்லை",
    whyStatus: "இந்த நிலை ஏன்?",
    met: "பொருந்துகிறது.",
    unmet: "பொருந்தவில்லை.",
    missing: "தகவல் இல்லை.",
  },
  assistant: {
    title: "Schemely AI குரல் உதவியாளர்",
    micStart: "பேச அழுத்தவும்",
    sendTranscript: "அனுப்பு",
    confirmAndCheck: "உறுதிசெய்து திட்டங்களைப் பார்",
    floatingLabel: "Schemely AI உடன் பேசுங்கள்",
  },
};
