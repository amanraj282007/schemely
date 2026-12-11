import type { TranslationDictionary } from "@/lib/i18n/types";

type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

export const bn: DeepPartial<TranslationDictionary> = {
  banner: {
    notice:
      "ডেমো অ্যাপ্লিকেশন — প্রকল্পের তথ্য ও যোগ্যতা মূল্যায়ন উদাহরণের জন্য। আবেদনের আগে সরকারি পোর্টালে যাচাই করুন।",
  },
  nav: {
    categories: "বিভাগসমূহ",
    howItWorks: "কীভাবে কাজ করে",
    exploreSchemes: "সব প্রকল্প দেখুন",
    voiceAssistant: "AI ভয়েস অ্যাসিস্ট্যান্ট",
    findSchemes: "আমার জন্য প্রকল্প খুঁজুন",
    languageLabel: "ভাষা",
  },
  home: {
    eyebrow: "ভারতীয় নাগরিক প্রকল্প অনুসন্ধান",
    heroTitle: "সরকারি সুবিধা আপনার ভাবনার চেয়েও কাছে।",
    heroSubtitle:
      "আপনার পরিবার ও পেশার উপযোগী কেন্দ্রীয় ও রাজ্য সরকারের প্রকল্প খুঁজুন। নিজের ভাষায় বলুন অথবা পাঁচটি সহজ প্রশ্নের উত্তর দিন।",
    ctaPrimary: "আমার জন্য প্রকল্প খুঁজুন",
    ctaVoice: "Schemely AI-এর সাথে কথা বলুন",
    ctaSecondary: "সব প্রকল্প দেখুন",
    catTitle: "প্রয়োজন অনুযায়ী প্রকল্প দেখুন",
    howTitle: "Schemely কীভাবে কাজ করে",
    featuredTitle: "উল্লেখযোগ্য প্রকল্প",
  },
  categories: {
    agriculture: "কৃষি ও কৃষক",
    disability: "প্রতিবন্ধী সহায়তা",
    education: "শিক্ষা ও বৃত্তি",
    employment: "কর্মসংস্থান ও দক্ষতা",
    business: "ব্যবসা ও MSME",
    finance: "আর্থিক অন্তর্ভুক্তি",
    health: "স্বাস্থ্য ও মাতৃত্ব",
    housing: "আবাসন",
    senior: "প্রবীণ নাগরিক",
    women: "নারী ও শিশু কল্যাণ",
  },
  explorer: {
    title: "সরকারি প্রকল্প অনুসন্ধান করুন",
    searchLabel: "প্রকল্প খুঁজুন",
    applyFilters: "ফিল্টার প্রয়োগ করুন",
    clearFilters: "মুছুন",
    voiceSearchBtn: "ভয়েস সার্চ",
    schemeDetails: "প্রকল্পের বিবরণ",
    centralGovt: "কেন্দ্রীয় সরকার",
  },
  questionnaire: {
    title: "ব্যক্তিগত যোগ্যতা যাচাই",
    stepCounterPrefix: "ধাপ",
    stepCounterOf: "/",
    tabPersonal: "1. ব্যক্তিগত",
    tabEconomic: "2. আর্থিক",
    tabEducation: "3. শিক্ষা",
    tabAdditional: "4. অতিরিক্ত",
    tabReview: "5. পর্যালোচনা",
    previous: "পূর্ববর্তী",
    next: "পরবর্তী",
    seeResults: "ফলাফল দেখুন",
  },
  results: {
    title: "আপনার উপযোগী প্রকল্প",
    editAnswers: "উত্তর পরিবর্তন করুন",
    likelyTitle: "যোগ্য হওয়ার সম্ভাবনা",
    possibleTitle: "আরও তথ্য প্রয়োজন",
    ineligibleTitle: "যোগ্য নয়",
    whyStatus: "এই অবস্থা কেন?",
    met: "পূর্ণ হয়েছে।",
    unmet: "পূর্ণ হয়নি।",
    missing: "তথ্য অনুপস্থিত।",
  },
  assistant: {
    title: "Schemely AI ভয়েস অ্যাসিস্ট্যান্ট",
    micStart: "কথা বলতে চাপুন",
    sendTranscript: "পাঠান",
    confirmAndCheck: "নিশ্চিত করুন ও প্রকল্প দেখুন",
    floatingLabel: "Schemely AI-এর সাথে কথা বলুন",
  },
};
