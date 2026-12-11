import type { TranslationDictionary } from "@/lib/i18n/types";

type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

export const orDict: DeepPartial<TranslationDictionary> = {
  banner: {
    notice:
      "ଡେମୋ ଆପ୍ — ଯୋଜନା ତଥ୍ୟ ଓ ଯୋଗ୍ୟତା ମୂଲ୍ୟାୟନ କେବଳ ଉଦାହରଣ ପାଇଁ। ଆବେଦନ ପୂର୍ବରୁ ସରକାରୀ ପୋର୍ଟାଲରେ ଯାଞ୍ଚ କରନ୍ତୁ।",
  },
  nav: {
    categories: "ବର୍ଗ",
    howItWorks: "ଏହା କିପରି କାମ କରେ",
    exploreSchemes: "ସମସ୍ତ ଯୋଜନା ଦେଖନ୍ତୁ",
    voiceAssistant: "AI ଭଏସ୍ ସହାୟକ",
    findSchemes: "ମୋ ପାଇଁ ଯୋଜନା ଖୋଜନ୍ତୁ",
    languageLabel: "ଭାଷା",
  },
  home: {
    eyebrow: "ଭାରତୀୟ ନାଗରିକ ଯୋଜନା ସନ୍ଧାନ",
    heroTitle: "ସରକାରୀ ସୁବିଧା ଆପଣଙ୍କ ଭାବନାଠାରୁ ଅଧିକ ନିକଟରେ ଅଛି।",
    heroSubtitle:
      "ଆପଣଙ୍କ ପରିବାର, ବୃତ୍ତି ଓ ଆବଶ୍ୟକତା ଅନୁସାରେ କେନ୍ଦ୍ର ଓ ରାଜ୍ୟ ସରକାରଙ୍କ କଲ୍ୟାଣ ଯୋଜନା ଖୋଜନ୍ତୁ।",
    ctaPrimary: "ମୋ ପାଇଁ ଯୋଜନା ଖୋଜନ୍ତୁ",
    ctaVoice: "Schemely AI ସହିତ କଥା ହୁଅନ୍ତୁ",
    ctaSecondary: "ସମସ୍ତ ଯୋଜନା ଦେଖନ୍ତୁ",
    catTitle: "ଆବଶ୍ୟକତା ଅନୁସାରେ ଯୋଜନା ଦେଖନ୍ତୁ",
    howTitle: "Schemely କିପରି କାମ କରେ",
    featuredTitle: "ପ୍ରମୁଖ ଯୋଜନା",
  },
  categories: {
    agriculture: "କୃଷି ଓ ଚାଷୀ",
    disability: "ଦିବ୍ୟାଙ୍ଗ ସହାୟତା",
    education: "ଶିକ୍ଷା ଓ ବୃତ୍ତି",
    employment: "ନିଯୁକ୍ତି ଓ ଦକ୍ଷତା",
    business: "ବ୍ୟବସାୟ ଓ MSME",
    finance: "ଆର୍ଥିକ ଅନ୍ତର୍ଭୁକ୍ତି",
    health: "ସ୍ୱାସ୍ଥ୍ୟ ଓ ମାତୃତ୍ୱ",
    housing: "ଆବାସ",
    senior: "ବରିଷ୍ଠ ନାଗରିକ",
    women: "ମହିଳା ଓ ଶିଶୁ କଲ୍ୟାଣ",
  },
  explorer: {
    title: "ସରକାରୀ ଯୋଜନା ଖୋଜନ୍ତୁ",
    searchLabel: "ଯୋଜନା ଖୋଜନ୍ତୁ",
    applyFilters: "ଫିଲ୍ଟର ପ୍ରୟୋଗ କରନ୍ତୁ",
    clearFilters: "ସଫା କରନ୍ତୁ",
    voiceSearchBtn: "ଭଏସ୍ ସନ୍ଧାନ",
    schemeDetails: "ଯୋଜନା ବିବରଣୀ",
    centralGovt: "କେନ୍ଦ୍ର ସରକାର",
  },
  questionnaire: {
    title: "ବ୍ୟକ୍ତିଗତ ଯୋଗ୍ୟତା ଯାଞ୍ଚ",
    stepCounterPrefix: "ସୋପାନ",
    stepCounterOf: "/",
    tabPersonal: "1. ବ୍ୟକ୍ତିଗତ",
    tabEconomic: "2. ଆର୍ଥିକ",
    tabEducation: "3. ଶିକ୍ଷା",
    tabAdditional: "4. ଅତିରିକ୍ତ",
    tabReview: "5. ସମୀକ୍ଷା",
    previous: "ପୂର୍ବବର୍ତ୍ତୀ",
    next: "ପରବର୍ତ୍ତୀ",
    seeResults: "ଫଳାଫଳ ଦେଖନ୍ତୁ",
  },
  results: {
    title: "ଆପଣଙ୍କ ପାଇଁ ଉପଯୁକ୍ତ ଯୋଜନା",
    editAnswers: "ଉତ୍ତର ବଦଳାନ୍ତୁ",
    likelyTitle: "ଯୋଗ୍ୟ ହେବାର ସମ୍ଭାବନା",
    possibleTitle: "ଅଧିକ ତଥ୍ୟ ଆବଶ୍ୟକ",
    ineligibleTitle: "ଯୋଗ୍ୟ ନୁହଁନ୍ତି",
    whyStatus: "ଏହି ସ୍ଥିତି କାହିଁକି?",
    met: "ପୂରଣ ହୋଇଛି।",
    unmet: "ପୂରଣ ହୋଇନାହିଁ।",
    missing: "ତଥ୍ୟ ଉପଲବ୍ଧ ନାହିଁ।",
  },
  assistant: {
    title: "Schemely AI ଭଏସ୍ ସହାୟକ",
    micStart: "କହିବା ପାଇଁ ଦବାନ୍ତୁ",
    sendTranscript: "ପଠାନ୍ତୁ",
    confirmAndCheck: "ନିଶ୍ଚିତ କରନ୍ତୁ ଓ ଯୋଜନା ଦେଖନ୍ତୁ",
    floatingLabel: "Schemely AI ସହିତ କଥା ହୁଅନ୍ତୁ",
  },
};
