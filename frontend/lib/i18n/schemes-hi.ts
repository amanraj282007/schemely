import type { LocaleCode } from "@/lib/i18n/languages";

export interface LocalizedSchemeCopy {
  name: string;
  description: string;
  department: string;
  process?: string;
}

export const STATE_NAMES_HI: Record<string, string> = {
  "Andaman and Nicobar Islands": "अंडमान और निकोबार द्वीप समूह",
  "Andhra Pradesh": "आंध्र प्रदेश",
  "Arunachal Pradesh": "अरुणाचल प्रदेश",
  Assam: "असम",
  Bihar: "बिहार",
  Chandigarh: "चंडीगढ़",
  Chhattisgarh: "छत्तीसगढ़",
  "Dadra and Nagar Haveli and Daman and Diu": "दादरा और नगर हवेली और दमन एवं दीव",
  Delhi: "दिल्ली",
  Goa: "गोवा",
  Gujarat: "गुजरात",
  Haryana: "हरियाणा",
  "Himachal Pradesh": "हिमाचल प्रदेश",
  "Jammu and Kashmir": "जम्मू और कश्मीर",
  Jharkhand: "झारखंड",
  Karnataka: "कर्नाटक",
  Kerala: "केरल",
  Ladakh: "लद्दाख",
  Lakshadweep: "लक्षद्वीप",
  "Madhya Pradesh": "मध्य प्रदेश",
  Maharashtra: "महाराष्ट्र",
  Manipur: "मणिपुर",
  Meghalaya: "मेघालय",
  Mizoram: "मिज़ोरम",
  Nagaland: "नागालैंड",
  Odisha: "ओडिशा",
  Puducherry: "पुडुचेरी",
  Punjab: "पंजाब",
  Rajasthan: "राजस्थान",
  Sikkim: "सिक्किम",
  "Tamil Nadu": "तमिलनाडु",
  Telangana: "तेलंगाना",
  Tripura: "त्रिपुरा",
  "Uttar Pradesh": "उत्तर प्रदेश",
  Uttarakhand: "उत्तराखंड",
  "West Bengal": "पश्चिम बंगाल",
};

export const SCHEMES_HI: Record<string, LocalizedSchemeCopy> = {
  "pm-kisan": {
    name: "पीएम-किसान · प्रधानमंत्री किसान सम्मान निधि",
    description: "भूमिधारक किसान परिवारों के लिए ₹6,000 वार्षिक प्रत्यक्ष आय सहायता (संस्थागत भूमिधारक और आयकरदाता अपात्र)।",
    department: "कृषि एवं किसान कल्याण मंत्रालय",
    process: "pmkisan.gov.in (Farmers Corner → New Farmer Registration) पर जाएं, आधार व मोबाइल OTP सत्यापित करें, खतौनी/भूमि विवरण दर्ज करें और अनिवार्य e-KYC पूरा करें।",
  },
  "pm-jay": {
    name: "आयुष्मान भारत · प्रधानमंत्री जन आरोग्य योजना (PM-JAY)",
    description: "SECC, BPL व वंचित परिवारों के लिए सूचीबद्ध अस्पतालों में प्रति वर्ष ₹5 लाख तक निःशुल्क कैशलेस इलाज (70+ वरिष्ठ नागरिकों हेतु वय वंदना लागू)।",
    department: "राष्ट्रीय स्वास्थ्य प्राधिकरण (NHA)",
    process: "beneficiary.nha.gov.in पर मोबाइल/राशन कार्ड/SECC आईडी से पात्रता जांचें और सूचीबद्ध अस्पताल के आरोग्य मित्र डेस्क पर पहचान पत्र दिखाकर कैशलेस उपचार प्राप्त करें।",
  },
  "pmay-g": {
    name: "प्रधानमंत्री आवास योजना – ग्रामीण (PMAY-G)",
    description: "ग्रामीण बीपीएल एवं आवासहीन परिवारों को पक्का मकान बनाने के लिए वित्तीय सहायता।",
    department: "ग्रामीण विकास मंत्रालय",
    process: "ग्राम पंचायत या pmayg.nic.in पर SECC 2011 / Awaas+ सूची में नाम जांचें, आधार से जुड़ा बैंक खाता और जॉब कार्ड जमा करें, तथा निर्माण चरणों पर किस्तें प्राप्त करें।",
  },
  "pmay-u": {
    name: "प्रधानमंत्री आवास योजना – शहरी (PMAY-U)",
    description: "शहरी निम्न-आय और आवासहीन परिवारों के लिए किफायती आवास एवं ब्याज सब्सिडी सहायता।",
    department: "आवासन और शहरी कार्य मंत्रालय",
    process: "pmaymis.gov.in या स्थानीय नगर निकाय (ULB) कार्यालय में आधार KYC और आय प्रमाण के साथ आवेदन करें।",
  },
  sukanya: {
    name: "सुकन्या समृद्धि योजना (SSY)",
    description: "10 वर्ष से कम आयु की बालिका के भविष्य और उच्च शिक्षा हेतु उच्च-ब्याज सरकारी बचत खाता।",
    department: "वित्त मंत्रालय",
    process: "किसी भी डाकघर या अधिकृत बैंक शाखा में बालिका का जन्म प्रमाणपत्र, अभिभावक का KYC और न्यूनतम ₹250 जमा कर खाता खोलें।",
  },
  mudra: {
    name: "प्रधानमंत्री मुद्रा योजना (PMMY)",
    description: "सूक्ष्म और लघु उद्यमों के लिए बिना गारंटी ₹20 लाख तक व्यवसाय ऋण सहायता।",
    department: "वित्तीय सेवा विभाग",
    process: "udyamimitra.in या किसी भी बैंक/NBFC शाखा में व्यवसाय योजना के साथ शिशु, किशोर या तरुण श्रेणी के तहत बिना गारंटी ऋण के लिए आवेदन करें।",
  },
  apy: {
    name: "अटल पेंशन योजना (APY)",
    description: "18 से 40 वर्ष के कामकाजी एवं असंगठित क्षेत्र के नागरिकों के लिए अंशदायी गारंटीकृत मासिक पेंशन योजना।",
    department: "पेंशन निधि विनियामक और विकास प्राधिकरण (PFRDA)",
  },
  csss: {
    name: "पीएम-यूएसपी केंद्रीय क्षेत्र कॉलेज एवं विश्वविद्यालय छात्रवृत्ति",
    description: "राष्ट्रीय छात्रवृत्ति पोर्टल (NSP) के माध्यम से मेधावी कॉलेज छात्रों के लिए उच्च शिक्षा छात्रवृत्ति।",
    department: "उच्च शिक्षा विभाग",
    process: "scholarships.gov.in पर NSP OTR पंजीकरण करें, कक्षा 12 की मेरिट व कॉलेज प्रवेश विवरण सत्यापित करें और वार्षिक आय प्रमाणपत्र अपलोड करें।",
  },
  nmmss: {
    name: "राष्ट्रीय आय-सह-योग्यता छात्रवृत्ति योजना (NMMSS)",
    description: "आर्थिक रूप से कमजोर मेधावी विद्यार्थियों की स्कूली शिक्षा जारी रखने के लिए छात्रवृत्ति।",
    department: "स्कूल शिक्षा और साक्षरता विभाग",
  },
  "post-matric-sc": {
    name: "अनुसूचित जाति छात्र पोस्ट-मैट्रिक छात्रवृत्ति",
    description: "मैट्रिक के बाद उच्च शिक्षा प्राप्त करने वाले पात्र अनुसूचित जाति (SC) छात्रों के लिए शिक्षा सहायता।",
    department: "सामाजिक न्याय और अधिकारिता मंत्रालय",
  },
  "top-class-pwd": {
    name: "दिव्यांग छात्रों के लिए टॉप क्लास शिक्षा छात्रवृत्ति",
    description: "उच्च शिक्षा प्राप्त करने वाले दिव्यांग विद्यार्थियों के लिए ट्यूशन व अध्ययन सहायता छात्रवृत्ति।",
    department: "दिव्यांगजन सशक्तिकरण विभाग",
  },
  "namo-shetkari": {
    name: "नमो शेतकरी महासन्मान निधि योजना",
    description: "महाराष्ट्र के किसान परिवारों के लिए राज्य सरकार की ₹6,000 वार्षिक प्रत्यक्ष आय सहायता।",
    department: "महाराष्ट्र सरकार",
  },
  pmfby: {
    name: "प्रधानमंत्री फसल बीमा योजना (PMFBY)",
    description: "प्राकृतिक आपदाओं से होने वाले फसल नुकसान से सुरक्षा के लिए रियायती फसल बीमा योजना।",
    department: "कृषि एवं किसान कल्याण मंत्रालय",
  },
  kcc: {
    name: "किसान क्रेडिट कार्ड (KCC)",
    description: "किसानों की खेती और कार्यशील पूंजी की जरूरतों के लिए रियायती ब्याज पर अल्पकालिक कृषि ऋण।",
    department: "वित्तीय सेवा विभाग",
  },
  pmkmy: {
    name: "प्रधानमंत्री किसान मान-धन योजना (PM-KMY)",
    description: "छोटे और सीमांत किसानों के लिए 60 वर्ष की आयु के बाद ₹3,000 मासिक पेंशन योजना।",
    department: "कृषि एवं किसान कल्याण मंत्रालय",
  },
  pmmvy: {
    name: "प्रधानमंत्री मातृ वंदना योजना (PMMVY)",
    description: "गर्भवती और स्तनपान कराने वाली माताओं के लिए पोषण और स्वास्थ्य हेतु प्रत्यक्ष नकद मातृत्व सहायता।",
    department: "महिला एवं बाल विकास मंत्रालय",
  },
  jsy: {
    name: "जननी सुरक्षा योजना (JSY)",
    description: "संस्थागत प्रसव को बढ़ावा देने के लिए सुरक्षित मातृत्व नकद प्रोत्साहन सहायता।",
    department: "राष्ट्रीय स्वास्थ्य मिशन",
  },
  kanyashree: {
    name: "कन्याश्री प्रकल्प योजना",
    description: "पश्चिम बंगाल में छात्राओं की उच्च शिक्षा को बढ़ावा देने और बाल विवाह रोकने हेतु वार्षिक छात्रवृत्ति व अनुदान।",
    department: "पश्चिम बंगाल सरकार",
  },
  pmkvy: {
    name: "प्रधानमंत्री कौशल विकास योजना (PMKVY)",
    description: "मान्यता प्राप्त प्रशिक्षण केंद्रों के माध्यम से निःशुल्क उद्योग-उन्मुख कौशल प्रशिक्षण एवं प्रमाणन।",
    department: "कौशल विकास और उद्यमिता मंत्रालय",
  },
  ncs: {
    name: "राष्ट्रीय करियर सेवा (NCS पोर्टल)",
    description: "पंजीकृत रोजगार मिलान, करियर परामर्श और कौशल विकास सेवाएं।",
    department: "श्रम और रोजगार मंत्रालय",
  },
  pmegp: {
    name: "प्रधानमंत्री रोजगार सृजन कार्यक्रम (PMEGP)",
    description: "नए सूक्ष्म उद्यम और स्वरोजगार इकाइयाँ स्थापित करने के लिए क्रेडिट-लिंक्ड पूंजी सब्सिडी।",
    department: "सूक्ष्म, लघु और मध्यम उद्यम मंत्रालय (MSME)",
  },
  "pm-vishwakarma": {
    name: "पीएम विश्वकर्मा योजना",
    description: "पारंपरिक कारीगरों और शिल्पकारों के लिए टूलकिट अनुदान, कौशल प्रशिक्षण और सस्ता व्यवसाय ऋण।",
    department: "सूक्ष्म, लघु और मध्यम उद्यम मंत्रालय (MSME)",
  },
  svanidhi: {
    name: "पीएम स्वनिधि (स्ट्रीट वेंडर आत्मनिर्भर निधि)",
    description: "शहरी रेहड़ी-पटरी विक्रेताओं के लिए बिना गारंटी कार्यशील पूंजी सूक्ष्म ऋण और डिजिटल प्रोत्साहन।",
    department: "आवासन और शहरी कार्य मंत्रालय",
  },
  ignoaps: {
    name: "इंदिरा गांधी राष्ट्रीय वृद्धावस्था पेंशन योजना (IGNOAPS)",
    description: "राष्ट्रीय सामाजिक सहायता कार्यक्रम (NSAP) के अंतर्गत बीपीएल वरिष्ठ नागरिकों के लिए मासिक पेंशन।",
    department: "ग्रामीण विकास मंत्रालय",
  },
  ignwps: {
    name: "इंदिरा गांधी राष्ट्रीय विधवा पेंशन योजना (IGNWPS)",
    description: "40 वर्ष और उससे अधिक आयु की बीपीएल विधवा महिलाओं के लिए मासिक पेंशन सहायता।",
    department: "ग्रामीण विकास मंत्रालय",
  },
  igndps: {
    name: "इंदिरा गांधी राष्ट्रीय दिव्यांग पेंशन योजना (IGNDPS)",
    description: "गंभीर दिव्यांगता वाले वयस्क बीपीएल नागरिकों के लिए मासिक दिव्यांग पेंशन सहायता।",
    department: "ग्रामीण विकास मंत्रालय",
  },
  adip: {
    name: "एडिप (ADIP) सहायक उपकरण सहायता योजना",
    description: "दिव्यांग व्यक्तियों को निःशुल्क आधुनिक सहायक यंत्र एवं कृत्रिम अंग उपलब्ध कराने की योजना।",
    department: "दिव्यांगजन सशक्तिकरण विभाग",
  },
  rvy: {
    name: "राष्ट्रीय वयोश्री योजना (RVY)",
    description: "बीपीएल वरिष्ठ नागरिकों को निःशुल्क शारीरिक सहायता और दैनिक जीवन के सहायक उपकरण प्रदान करने की योजना।",
    department: "सामाजिक न्याय और अधिकारिता मंत्रालय",
  },
  pmjdy: {
    name: "प्रधानमंत्री जन धन योजना (PMJDY)",
    description: "रुपे डेबिट कार्ड, दुर्घटना बीमा और ओवरड्राफ्ट सुविधा के साथ जीरो-बैलेंस बैंक खाता।",
    department: "वित्तीय सेवा विभाग",
  },
  pmjjby: {
    name: "प्रधानमंत्री जीवन ज्योति बीमा योजना (PMJJBY)",
    description: "बैंक खातों के माध्यम से ₹436 वार्षिक प्रीमियम पर ₹2 लाख का वार्षिक जीवन बीमा सुरक्षा कवच।",
    department: "वित्तीय सेवा विभाग",
  },
  pmsby: {
    name: "प्रधानमंत्री सुरक्षा बीमा योजना (PMSBY)",
    description: "मात्र ₹20 वार्षिक प्रीमियम पर ₹2 लाख का दुर्घटना मृत्यु एवं दिव्यांगता बीमा।",
    department: "वित्तीय सेवा विभाग",
  },
  mahadbt: {
    name: "महाराष्ट्र पोस्ट-मैट्रिक छात्रवृत्ति (MahaDBT)",
    description: "महाराष्ट्र MahaDBT पोर्टल के माध्यम से पोस्ट-मैट्रिक उच्च शिक्षा शुल्क व भत्ता सहायता।",
    department: "सामाजिक न्याय विभाग, महाराष्ट्र",
  },
  "lakshmir-bhandar": {
    name: "लक्ष्मीर भंडार योजना",
    description: "पश्चिम बंगाल में महिला परिवार मुखियाओं के लिए मासिक प्रत्यक्ष वित्तीय सहायता।",
    department: "पश्चिम बंगाल सरकार",
  },
  "ssp-karnataka": {
    name: "कर्नाटक पोस्ट-मैट्रिक छात्रवृत्ति (SSP)",
    description: "कर्नाटक के राज्य छात्रवृत्ति पोर्टल (SSP) के माध्यम से पोस्ट-मैट्रिक छात्र वित्तीय सहायता।",
    department: "कर्नाटक सरकार",
  },
  "pm-vidyalaxmi": {
    name: "पीएम-विद्यालक्ष्मी योजना",
    description: "प्रमुख उच्च शिक्षण संस्थानों में ₹8 लाख तक की पारिवारिक आय वाले छात्रों को बिना गारंटी शिक्षा ऋण और 3 प्रतिशत ब्याज सब्सिडी।",
    department: "उच्च शिक्षा विभाग",
    process: "QHEI सूचीबद्ध संस्थान में प्रवेश प्राप्त करने के बाद pmvidyalaxmi.co.in पोर्टल पर बैंकों के लिए एकीकृत आवेदन करें और ब्याज सब्सिडी हेतु आय प्रमाण अपलोड करें।",
  },
  nats: {
    name: "राष्ट्रीय प्रशिक्षुता प्रशिक्षण योजना (NATS 2.0)",
    description: "डिप्लोमा और डिग्री छात्रों के लिए ₹8,000–₹9,000 मासिक स्टाइपेंड सहित 1-वर्षीय सशुल्क औद्योगिक प्रशिक्षुता।",
    department: "शिक्षा मंत्रालय",
    process: "nats.education.gov.in पर छात्र पंजीकरण पूरा करें, संस्थान द्वारा सत्यापन के बाद सूचीबद्ध औद्योगिक प्रशिक्षण पदों पर आवेदन करें।",
  },
  "pm-internship": {
    name: "पीएम इंटर्नशिप योजना",
    description: "21–24 वर्ष के युवाओं को 12 महीने की कॉर्पोरेट इंटर्नशिप, ₹5,000 मासिक भत्ता और ₹6,000 एकमुश्त अनुदान।",
    department: "कॉर्पोरेट कार्य मंत्रालय",
  },
  "yuva-nidhi": {
    name: "कर्नाटक युवा निधि गारंटी योजना",
    description: "कर्नाटक के बेरोज़गार स्नातकों (₹3,000/माह) और डिप्लोमा धारकों (₹1,500/माह) के लिए मासिक भत्ता।",
    department: "कर्नाटक सरकार",
  },
  "gruha-lakshmi-ka": {
    name: "कर्नाटक गृह लक्ष्मी योजना",
    description: "कर्नाटक में परिवार की महिला मुखिया को प्रति माह ₹2,000 प्रत्यक्ष वित्तीय सहायता।",
    department: "कर्नाटक सरकार",
  },
  "vidyasiri-ka": {
    name: "कर्नाटक विद्यासिरी भोजन एवं आवास सहायता",
    description: "कर्नाटक के पोस्ट-मैट्रिक छात्रों के लिए मासिक छात्रावास एवं भोजन स्टाइपेंड सहायता।",
    department: "कर्नाटक सरकार",
  },
  "aicte-pragati": {
    name: "एआईसीटीई (AICTE) प्रगति छात्रा छात्रवृत्ति",
    description: "तकनीकी डिप्लोमा या डिग्री इंजीनियरिंग में पढ़ने वाली छात्राओं को ₹50,000 वार्षिक छात्रवृत्ति।",
    department: "अखिल भारतीय तकनीकी शिक्षा परिषद (AICTE)",
  },
  "pm-yasasvi": {
    name: "पीएम-यशस्वी पोस्ट-मैट्रिक छात्रवृत्ति (OBC/EBC/DNT)",
    description: "OBC, EBC और DNT वर्ग के विद्यार्थियों के लिए केंद्रीय ट्यूशन और भत्ता छात्रवृत्ति।",
    department: "सामाजिक न्याय और अधिकारिता मंत्रालय",
  },
  "nsp-minority": {
    name: "अल्पसंख्यक छात्र पोस्ट-मैट्रिक छात्रवृत्ति",
    description: "अधिसूचित अल्पसंख्यक समुदायों के विद्यार्थियों की प्रवेश एवं ट्यूशन फीस हेतु केंद्रीय छात्रवृत्ति।",
    department: "अल्पसंख्यक कार्य मंत्रालय",
  },
  "standup-india": {
    name: "स्टैंड-अप इंडिया उद्यम ऋण योजना",
    description: "नया व्यवसाय शुरू करने वाली महिला और SC/ST उद्यमियों को ₹10 लाख से ₹1 करोड़ तक बैंक ऋण।",
    department: "वित्तीय सेवा विभाग",
  },
  "lakhpati-didi": {
    name: "लखपति दीदी पहल (DAY-NRLM SHG)",
    description: "स्वयं सहायता समूह (SHG) की ग्रामीण महिलाओं को ₹1 लाख+ वार्षिक आय हेतु कौशल प्रशिक्षण व बिना गारंटी ऋण।",
    department: "ग्रामीण विकास मंत्रालय",
  },
  "ladki-bahin": {
    name: "मुख्यमंत्री माझी लाडकी बहिन योजना",
    description: "महाराष्ट्र की 21–65 वर्ष आयु की पात्र महिलाओं को प्रति माह ₹1,500 वित्तीय सहायता।",
    department: "महाराष्ट्र सरकार",
  },
  "annadata-sukhibhava": {
    name: "अन्नदाता सुखीभव – पीएम-किसान (आंध्र प्रदेश)",
    description: "आंध्र प्रदेश के किसान परिवारों के लिए राज्य व केंद्र सरकार की संयुक्त निवेश सहायता।",
    department: "आंध्र प्रदेश सरकार",
  },
  "kalaignar-magalir": {
    name: "कलैग्नार मगलिर उरिमई थिट्टम",
    description: "तमिलनाडु में पात्र परिवार की महिला मुखियाओं के लिए ₹1,000 मासिक मूल आय सहायता।",
    department: "तमिलनाडु सरकार",
  },
  "soil-health-card": {
    name: "मृदा स्वास्थ्य कार्ड (Soil Health Card) मिशन",
    description: "किसानों के खेत की मिट्टी की निःशुल्क जांच और उर्वरक उपयोग के लिए वैज्ञानिक मार्गदर्शन।",
    department: "कृषि एवं किसान कल्याण मंत्रालय",
  },
  "pm-kusum": {
    name: "पीएम-कुसुम सौर पंप एवं फीडर योजना",
    description: "किसानों को स्टैंडअलोन सौर कृषि जल पंप लगाने पर 60 प्रतिशत तक सरकारी सब्सिडी सहायता।",
    department: "नवीन और नवीकरणीय ऊर्जा मंत्रालय",
  },
  enam: {
    name: "ई-नाम (e-NAM) राष्ट्रीय कृषि बाजार",
    description: "किसानों को उपज का ऑनलाइन बेहतर मूल्य और सीधे भुगतान दिलाने वाला राष्ट्रीय डिजिटल मंडी पोर्टल।",
    department: "कृषि एवं किसान कल्याण मंत्रालय",
  },
  pmmsy: {
    name: "प्रधानमंत्री मत्स्य संपदा योजना (PMMSY)",
    description: "मछली पालन, कोल्ड चेन और जलीय कृषि उद्यमों के लिए सरकारी सब्सिडी एवं ऋण सहायता।",
    department: "मत्स्य पालन विभाग",
  },
  "ayushman-vaya": {
    name: "आयुष्मान वय वंदना कार्ड (70+ वर्ष)",
    description: "आय की परवाह किए बिना 70 वर्ष और उससे अधिक आयु के सभी वरिष्ठ नागरिकों को ₹5 लाख वार्षिक निःशुल्क इलाज।",
    department: "राष्ट्रीय स्वास्थ्य प्राधिकरण (NHA)",
  },
  "jan-aushadhi": {
    name: "प्रधानमंत्री भारतीय जनऔषधि परियोजना",
    description: "10,000+ जनऔषधि केंद्रों पर 50 से 90 प्रतिशत कम कीमत पर गुणवत्तापूर्ण जेनेरिक दवाइयां।",
    department: "औषध विभाग",
  },
  "esic-benefit": {
    name: "ईएसआईसी (ESIC) चिकित्सा एवं नकद बीमारी सुरक्षा",
    description: "बीमाकृत वेतनभोगी कर्मचारियों व उनके परिवारों के लिए संपूर्ण चिकित्सा, मातृत्व और बीमारी नकद सुरक्षा।",
    department: "श्रम और रोजगार मंत्रालय",
  },
  scss: {
    name: "वरिष्ठ नागरिक बचत योजना (SCSS)",
    description: "60+ आयु के नागरिकों के लिए सरकार समर्थित त्रैमासिक ब्याज वाली सुरक्षित सेवानिवृत्ति बचत योजना।",
    department: "वित्त मंत्रालय",
  },
  avyay: {
    name: "अटल वयो अभ्युदय योजना (AVYAY)",
    description: "वरिष्ठ नागरिकों के लिए एकीकृत वृद्धाश्रम, हेल्पलाइन (14567) और निवारक स्वास्थ्य सेवाएं।",
    department: "सामाजिक न्याय और अधिकारिता मंत्रालय",
  },
  "udid-card": {
    name: "विशिष्ट दिव्यांगता पहचान पत्र (UDID कार्ड)",
    description: "केंद्र और राज्य की सभी दिव्यांगजन कल्याण योजनाओं व यात्रा रियायतों के लिए एकल राष्ट्रीय पहचान पत्र।",
    department: "दिव्यांगजन सशक्तिकरण विभाग",
    process: "swavlambancard.gov.in पर पहचान पत्र व मेडिकल रिकॉर्ड के साथ ऑनलाइन पंजीकरण करें और जिला सरकारी अस्पताल के मेडिकल बोर्ड से जांच करवाकर डिजिटल UDID कार्ड डाउनलोड करें।",
  },
  "nhfdc-loan": {
    name: "दिव्यांगजन स्वावलंबन योजना (NDFDC ऋण)",
    description: "दिव्यांग व्यक्तियों के लिए शिक्षा, सहायक तकनीक और स्वरोजगार शुरू करने हेतु रियायती ऋण।",
    department: "दिव्यांगजन सशक्तिकरण विभाग",
  },
  "pm-surya-ghar": {
    name: "पीएम सूर्य घर: मुफ्त बिजली योजना",
    description: "छत पर सोलर पैनल लगाने पर ₹78,000 तक सब्सिडी और प्रति माह 300 यूनिट तक मुफ्त बिजली।",
    department: "नवीन और नवीकरणीय ऊर्जा मंत्रालय",
    process: "pmsuryaghar.gov.in पर बिजली उपभोक्ता नंबर से पंजीकरण करें, DISCOM अनुमोदन के बाद सूचीबद्ध वेंडर से सोलर पैनल लगवाएं और निरीक्षण के बाद DBT सब्सिडी पाएं।",
  },
  "kanya-sumangala-up": {
    name: "मुख्यमंत्री कन्या सुमंगला योजना (उत्तर प्रदेश)",
    description: "उत्तर प्रदेश में बालिकाओं के स्वास्थ्य, स्कूली शिक्षा और कॉलेज प्रवेश के लिए 6 चरणों में ₹25,000 तक अनुदान।",
    department: "उत्तर प्रदेश सरकार",
  },
  "student-credit-card-bihar": {
    name: "बिहार स्टूडेंट क्रेडिट कार्ड योजना",
    description: "बिहार के 12वीं उत्तीर्ण विद्यार्थियों को उच्च शिक्षा हेतु 1 से 4 प्रतिशत ब्याज पर ₹4 लाख तक रियायती शिक्षा ऋण।",
    department: "बिहार सरकार",
  },
  "chiranjeevi-rajasthan": {
    name: "मुख्यमंत्री आयुष्मान आरोग्य योजना (राजस्थान)",
    description: "राजस्थान के परिवारों के लिए प्रति वर्ष ₹25 लाख तक कैशलेस अस्पताल उपचार और दुर्घटना बीमा कवच।",
    department: "राजस्थान सरकार",
  },
  "ladli-behna-mp": {
    name: "मुख्यमंत्री लाडली बहना योजना (मध्य प्रदेश)",
    description: "मध्य प्रदेश की 21–60 वर्ष आयु की पात्र महिलाओं को प्रति माह ₹1,250 प्रत्यक्ष वित्तीय सहायता।",
    department: "मध्य प्रदेश सरकार",
  },
  "namo-lakshmi-gu": {
    name: "नमो लक्ष्मी योजना (गुजरात)",
    description: "गुजरात में कक्षा 9 से 12 तक की छात्राओं की माध्यमिक शिक्षा हेतु कुल ₹50,000 छात्रवृत्ति सहायता।",
    department: "गुजरात सरकार",
  },
  "life-mission-kerala": {
    name: "लाइफ (LIFE) मिशन आवास सहायता (केरल)",
    description: "केरल के भूमिहीन और बेघर परिवारों को सुरक्षित पक्का घर बनाने के लिए राज्य आवास अनुदान।",
    department: "केरल सरकार",
  },
  "rythu-bharosa-ts": {
    name: "रायथु भरोसा किसान निवेश सहायता (तेलंगाना)",
    description: "तेलंगाना के भूमिधारक किसानों को प्रति एकड़ मौसमी कृषि निवेश वित्तीय सहायता।",
    department: "तेलंगाना सरकार",
  },
  "cm-kisan-odisha": {
    name: "सीएम-किसान ओडिशा सहायता योजना",
    description: "ओडिशा के छोटे, सीमांत और भूमिहीन किसानों को दो किस्तों में ₹4,000 वार्षिक वित्तीय सहायता।",
    department: "ओडिशा सरकार",
  },
  "aashirwad-punjab": {
    name: "आशीर्वाद योजना / शगुन सहायता (पंजाब)",
    description: "पंजाब के निम्न-आय, SC, BC और विधवा परिवारों की बेटियों के विवाह पर ₹51,000 वित्तीय सहायता।",
    department: "पंजाब सरकार",
  },
  "orunodoi-assam": {
    name: "अरुणोदय मासिक परिवार सहायता (असम)",
    description: "असम के निम्न-आय परिवारों की महिला मुखिया के बैंक खाते में प्रति माह ₹1,250 प्रत्यक्ष लाभ अंतरण।",
    department: "असम सरकार",
  },
  "maiya-samman-jh": {
    name: "मुख्यमंत्री मंईयां सम्मान योजना (झारखंड)",
    description: "झारखंड में गैर-आयकरदाता परिवारों की 18–50 वर्ष की महिलाओं को प्रति माह ₹2,500 सीधा बैंक अंतरण।",
    department: "झारखंड सरकार",
  },
  "chirayu-haryana": {
    name: "चिरायु आयुष्मान हरियाणा योजना",
    description: "हरियाणा में ₹3 लाख तक आय वाले सत्यापित परिवारों को ₹5 लाख वार्षिक निःशुल्क कैशलेस अस्पताल इलाज।",
    department: "हरियाणा सरकार",
  },
};

export const CATEGORY_PROCESS_HI: Record<string, string> = {
  agriculture: "आधिकारिक कृषि पोर्टल या नजदीकी कृषि/CSC केंद्र पर भूमि रिकॉर्ड (खतौनी/RoR) और आधार-लिंक्ड बैंक पासबुक के साथ पंजीकरण करें।",
  education: "आधिकारिक छात्रवृत्ति पोर्टल पर One-Time Registration (OTR) पूरा करें, अंकतालिका व आय प्रमाणपत्र अपलोड करें और अपने संस्थान से डिजिटल सत्यापन करवाएं।",
  health: "आधिकारिक स्वास्थ्य पोर्टल पर राशन कार्ड या SECC आईडी से परिवार की पात्रता जांचें और सूचीबद्ध अस्पताल के सहायता डेस्क पर पहचान पत्र दिखाएं।",
  women: "राज्य के महिला एवं बाल कल्याण पोर्टल या नजदीकी आंगनवाड़ी/ग्राम पंचायत में आयु, निवास और आधार से जुड़े बैंक खाते के विवरण सहित आवेदन करें।",
  employment: "निर्धारित कौशल या रोजगार पोर्टल पर शैक्षणिक/प्रशिक्षण प्रमाणपत्र और आधार KYC के साथ पंजीकरण कर प्रशिक्षण या अप्रेंटिसशिप के लिए आवेदन करें।",
  business: "अपनी व्यावसायिक परियोजना (या उद्यम पंजीकरण) तैयार कर आधिकारिक ऋण पोर्टल अथवा निकटतम सरकारी बैंक/CSC केंद्र के माध्यम से जमा करें।",
  housing: "ग्राम पंचायत, नगर पालिका या आवास पोर्टल पर पारिवारिक आय और आवास स्थिति का सत्यापन जमा कर किस्तों के लिए पंजीकरण करें।",
  senior: "स्थानीय पंचायत, नगर निकाय, बैंक या डाकघर शाखा में आयु प्रमाण (60+/70+/80+) और आय घोषणा पत्र KYC सहित प्रस्तुत करें।",
  disability: "आधिकारिक सशक्तिकरण पोर्टल या जिला समाज कल्याण कार्यालय में UDID कार्ड / दिव्यांगता प्रमाणपत्र और आय प्रमाण अपलोड करें।",
  finance: "नजदीकी बैंक शाखा, बैंक मित्र या डाकघर में आधार/KYC और नॉमिनी विवरण के साथ बीमा या बचत खाता सक्रिय करें।",
};

export const DOCS_HI: Record<string, string> = {
  "Landholding / cultivation record in applicant family name": "आवेदक/परिवार के नाम भूमि स्वामित्व या खेती का रिकॉर्ड (खतौनी / RoR)",
  "Bank passbook enabled for Aadhaar-based DBT (NPCI seeded)": "आधार-आधारित DBT (NPCI सीडेड) के लिए सक्रिय बैंक पासबुक",
  "Identity & state residence verification": "पहचान पत्र एवं राज्य निवास प्रमाण सत्यापन",
  "PM-JAY / SECC family eligibility ID or Ration Card": "PM-JAY / SECC पारिवारिक पात्रता आईडी या राशन कार्ड",
  "Government identity proof of patient at empanelled hospital": "सूचीबद्ध अस्पताल में रोगी का सरकारी पहचान पत्र",
  "Pre-authorisation & Arogya Mitra verification at hospital helpdesk": "अस्पताल हेल्पडेस्क पर प्री-ऑथराइजेशन एवं आरोग्य मित्र सत्यापन",
  "Class 12 / higher secondary board marksheet (top 20 percentile / 80%+)": "कक्षा 12 / उच्च माध्यमिक बोर्ड अंकतालिका (शीर्ष 20 पर्सेंटाइल / 80%+)",
  "College admission receipt & online institution verification on NSP": "कॉलेज प्रवेश रसीद और NSP पर संस्थान द्वारा ऑनलाइन सत्यापन",
  "Annual household income certificate & bank passbook": "वार्षिक पारिवारिक आय प्रमाणपत्र एवं बैंक पासबुक",
  "Admission letter from QHEI (NAAC/NIRF-listed institution)": "QHEI (NAAC/NIRF-सूचीबद्ध संस्थान) से प्रवेश पत्र",
  "Course fee schedule & parental income proof (for interest subvention)": "पाठ्यक्रम शुल्क विवरण एवं अभिभावक आय प्रमाण (ब्याज सब्सिडी हेतु)",
  "Co-applicant & student KYC + academic marksheets": "सह-आवेदक एवं छात्र का KYC तथा शैक्षणिक अंकतालिकाएं",
  "Engineering/general degree or diploma provisional certificate / marksheet": "इंजीनियरिंग/सामान्य डिग्री या डिप्लोमा प्रमाणपत्र / अंकतालिका",
  "Active student registration on NATS portal & bank account": "NATS पोर्टल पर सक्रिय छात्र पंजीकरण एवं बैंक खाता",
  "Government identity proof & passport photograph": "सरकारी पहचान पत्र एवं पासपोर्ट आकार का फोटो",
  "Recent residential electricity bill & consumer number": "नवीनतम आवासीय बिजली बिल एवं उपभोक्ता संख्या",
  "Rooftop ownership / consent & technical feasibility approval": "छत स्वामित्व / सहमति एवं तकनीकी व्यवहार्यता अनुमोदन",
  "Bank passbook for rooftop solar subsidy credit": "सोलर सब्सिडी प्राप्त करने हेतु बैंक पासबुक",
  "Disability assessment certificate from notified Medical Authority": "अधिसूचित चिकित्सा प्राधिकरण से दिव्यांगता मूल्यांकन प्रमाणपत्र",
  "Identity & address proof + recent passport photograph": "पहचान व पता प्रमाण तथा नवीनतम पासपोर्ट फोटो",
  "Land ownership or cultivation record (RoR / Khata / 7-12 extract)": "भूमि स्वामित्व या कृषि रिकॉर्ड (RoR / खाता / 7-12)",
  "Bank passbook linked with mobile number for Direct Benefit Transfer": "प्रत्यक्ष लाभ अंतरण (DBT) के लिए मोबाइल से जुड़ा बैंक पासबुक",
  "Government identity & domicile proof (Aadhaar / Voter ID)": "सरकारी पहचान एवं निवास प्रमाण (आधार / मतदाता पहचान पत्र)",
  "Previous qualifying examination marksheet & institutional bonafide certificate": "पिछली परीक्षा की अंकतालिका एवं संस्थान का बोनाफाइड प्रमाणपत्र",
  "Annual family income certificate issued by competent authority": "सक्षम प्राधिकारी द्वारा जारी वार्षिक पारिवारिक आय प्रमाणपत्र",
  "Student bank account details & valid government identity proof": "छात्र बैंक खाता विवरण एवं वैध सरकारी पहचान पत्र",
  "Household ration / SECC beneficiary family record or BPL card": "परिवार राशन कार्ड / SECC लाभार्थी रिकॉर्ड या बीपीएल कार्ड",
  "Government identity proof for eligible family members": "पात्र परिवार के सदस्यों का सरकारी पहचान पत्र",
  "Active mobile number & bank account for cashless/reimbursement records": "सक्रिय मोबाइल नंबर एवं बैंक खाता विवरण",
  "Age & identity proof of woman/girl applicant and parent/guardian (if minor)": "आवेदिका की आयु व पहचान प्रमाण (और नाबालिग होने पर अभिभावक का विवरण)",
  "Household income or domicile proof & active single/joint bank passbook": "पारिवारिक आय/निवास प्रमाण एवं सक्रिय बैंक पासबुक",
  "Birth/MCP card or SHG registration details where applicable": "जन्म/MCP कार्ड या SHG पंजीकरण विवरण (जहाँ लागू हो)",
  "Highest educational qualification / marksheet or skill trade certificate": "उच्चतम शैक्षणिक योग्यता / अंकतालिका या कौशल प्रमाणपत्र",
  "Identity, age & state domicile proof": "पहचान, आयु एवं राज्य निवास प्रमाण",
  "Active savings bank account for stipend/DBT credit": "स्टाइपेंड/DBT प्राप्त करने हेतु सक्रिय बचत बैंक खाता",
  "Business / Udyam registration or project proposal with cost estimate": "व्यवसाय / उद्यम पंजीकरण या लागत अनुमान सहित परियोजना प्रस्ताव",
  "Identity, address proof & artisan/trade certificate (if applicable)": "पहचान, पता प्रमाण एवं कारीगर/ट्रेड प्रमाणपत्र",
  "Active business or savings bank account statement": "सक्रिय व्यवसाय या बचत बैंक खाते का विवरण",
  "Household income certificate & non-pucca/ownership status declaration": "पारिवारिक आय प्रमाणपत्र एवं कच्चे घर/स्वामित्व स्थिति की घोषणा",
  "Identity, residence & electricity/plot allotment details": "पहचान, निवास एवं बिजली/भूखंड आवंटन विवरण",
  "Bank passbook for subsidy disbursement": "सब्सिडी वितरण के लिए बैंक पासबुक",
  "Age proof confirming senior citizen threshold (60+ or 80+ years)": "वरिष्ठ नागरिक आयु प्रमाण (60+ या 80+ वर्ष)",
  "Income / BPL / pensioner declaration & address proof": "आय / बीपीएल / पेंशनर घोषणा एवं पता प्रमाण",
  "Bank / Post Office savings passbook linked for DBT": "DBT के लिए जुड़ा बैंक / डाकघर बचत पासबुक",
  "UDID Card or medical disability certificate (40%+ impairment)": "UDID कार्ड या चिकित्सा दिव्यांगता प्रमाणपत्र (40%+)",
  "Annual household income & residence certificate": "वार्षिक पारिवारिक आय एवं निवास प्रमाणपत्र",
  "Government identity proof & bank account details": "सरकारी पहचान पत्र एवं बैंक खाता विवरण",
  "KYC identity & current residential address proof": "KYC पहचान एवं वर्तमान निवास पते का प्रमाण",
  "Active bank / Post Office account details & nominee declaration": "सक्रिय बैंक/डाकघर खाता विवरण एवं नॉमिनी घोषणा",
  "Passport-size photograph & mobile number for SMS alerts": "पासपोर्ट आकार का फोटो एवं SMS अलर्ट हेतु मोबाइल नंबर",
};

export function localizeScheme<
  T extends {
    id: string;
    name: string;
    description: string;
    benefits?: string;
    department?: string;
    category?: { id: string; name: string };
    application_process?: string;
  },
>(scheme: T, locale: LocaleCode): T {
  if (locale !== "hi") return scheme;
  const tr = SCHEMES_HI[scheme.id];
  const fallbackProcess = scheme.category
    ? CATEGORY_PROCESS_HI[scheme.category.id]
    : undefined;
  return {
    ...scheme,
    name: tr?.name || scheme.name,
    description: tr?.description || scheme.description,
    benefits: tr?.description || scheme.benefits,
    department: tr?.department || scheme.department,
    application_process: tr?.process || fallbackProcess || scheme.application_process,
  };
}

export function localizeState(
  state: string | null | undefined,
  locale: LocaleCode
): string | null | undefined {
  if (!state || locale !== "hi") return state;
  return STATE_NAMES_HI[state] || state;
}

export function localizeDocumentName(name: string, locale: LocaleCode): string {
  if (locale !== "hi") return name;
  return DOCS_HI[name] || name;
}
