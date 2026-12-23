from __future__ import annotations

import re
from typing import Any

from pydantic import ValidationError
from sqlalchemy import or_, select
from sqlalchemy.orm import Session, noload

from app.core.languages import resolve_language
from app.core.states import STATES
from app.models.catalog import Category, Scheme
from app.schemas.catalog import EligibilityOut, SchemeSummary, Status
from app.schemas.profile import Profile
from app.schemas.voice import ConverseResponse, SearchFiltersOut
from app.services.eligibility import LABELS, rank
from app.services.voice_providers import VoiceProvider

STATE_ALIASES: dict[str, str] = {
    **{s.lower(): s for s in STATES},
    "new delhi": "Delhi",
    "nct of delhi": "Delhi",
    "pondicherry": "Puducherry",
    "j&k": "Jammu and Kashmir",
    # Major cities -> state hints
    "hyderabad": "Telangana",
    "warangal": "Telangana",
    "vijayawada": "Andhra Pradesh",
    "visakhapatnam": "Andhra Pradesh",
    "vizag": "Andhra Pradesh",
    "tirupati": "Andhra Pradesh",
    "guntur": "Andhra Pradesh",
    "mumbai": "Maharashtra",
    "pune": "Maharashtra",
    "nagpur": "Maharashtra",
    "nashik": "Maharashtra",
    "bengaluru": "Karnataka",
    "bangalore": "Karnataka",
    "mysuru": "Karnataka",
    "mysore": "Karnataka",
    "chennai": "Tamil Nadu",
    "coimbatore": "Tamil Nadu",
    "madurai": "Tamil Nadu",
    "kolkata": "West Bengal",
    "howrah": "West Bengal",
    "kochi": "Kerala",
    "thiruvananthapuram": "Kerala",
    "ahmedabad": "Gujarat",
    "surat": "Gujarat",
    "vadodara": "Gujarat",
    "jaipur": "Rajasthan",
    "lucknow": "Uttar Pradesh",
    "kanpur": "Uttar Pradesh",
    "varanasi": "Uttar Pradesh",
    "ghazipur": "Uttar Pradesh",
    "prayagraj": "Uttar Pradesh",
    "allahabad": "Uttar Pradesh",
    "gorakhpur": "Uttar Pradesh",
    "agra": "Uttar Pradesh",
    "noida": "Uttar Pradesh",
    "patna": "Bihar",
    "bhubaneswar": "Odisha",
    "cuttack": "Odisha",
    "ludhiana": "Punjab",
    "amritsar": "Punjab",
    "bhopal": "Madhya Pradesh",
    "indore": "Madhya Pradesh",
    "raipur": "Chhattisgarh",
    "ranchi": "Jharkhand",
    "guwahati": "Assam",
    # Native script state names
    "महाराष्ट्र": "Maharashtra",
    "कर्नाटक": "Karnataka",
    "ఆంధ్రప్రదేశ్": "Andhra Pradesh",
    "తెలంగాణ": "Telangana",
    "उत्तर प्रदेश": "Uttar Pradesh",
    "बिहार": "Bihar",
    "तमिलनाडु": "Tamil Nadu",
    "தமிழ்நாடு": "Tamil Nadu",
    "पश्चिम बंगाल": "West Bengal",
    "বাংলা": "West Bengal",
    "ಕನ್ನಡ": "Karnataka",
    "ಕರ್ನಾಟಕ": "Karnataka",
    "गुजरात": "Gujarat",
    "ગુજરાત": "Gujarat",
    "पंजाब": "Punjab",
    "ਪੰਜਾਬ": "Punjab",
    "ओडिशा": "Odisha",
    "ଓଡ଼ିଶା": "Odisha",
    "केरल": "Kerala",
    "കേരളം": "Kerala",
    "andhra": "Andhra Pradesh",
    "orissa": "Odisha",
}

UPPERCASE_STATE_CODES: dict[str, str] = {
    "AP": "Andhra Pradesh",
    "TS": "Telangana",
    "MH": "Maharashtra",
    "KA": "Karnataka",
    "TN": "Tamil Nadu",
    "WB": "West Bengal",
    "UP": "Uttar Pradesh",
    "UK": "Uttarakhand",
    "MP": "Madhya Pradesh",
    "HP": "Himachal Pradesh",
    "JK": "Jammu and Kashmir",
}

CATEGORY_KEYWORDS: dict[str, tuple[str, ...]] = {
    "agriculture": ("farmer", "farmers", "agriculture", "crop", "kisan", "raitu", "farming", "किसान", "खेती", "कृषि", "రైతు", "शेतकरी", "விவசாயி"),
    "education": ("scholarship", "scholarships", "student", "students", "college", "school", "education", "study", "छात्र", "छात्रवृत्ति", "पढ़ाई", "విద్యార్థి", "மாணவர்"),
    "health": ("health", "hospital", "medical", "ayushman", "maternity", "delivery", "healthcare", "स्वास्थ्य", "अस्पताल", "आयुष्मान", "इलाज", "ఆరోగ్యం"),
    "women": ("women", "woman", "girl", "widow", "maternity", "pregnant", "mahila", "entrepreneur", "महिला", "नारी", "बेटी", "विधवा", "మహిళ", "பெண்"),
    "business": ("business", "entrepreneur", "entrepreneurs", "msme", "loan", "mudra", "vendor", "artisan", "startup", "व्यवसाय", "व्यापार", "ऋण", "लोन", "उद्यमी", "వ్యాపారం"),
    "housing": ("house", "housing", "home", "awas", "shelter", "आवास", "घर", "मकान", "ఇల్లు"),
    "senior": ("senior", "elderly", "old age", "pensioner", "60+", "बुजुर्ग", "वृद्ध", "पेंशन", "పెన్షన్"),
    "disability": ("disability", "disabled", "divyang", "pwd", "handicap", "दिव्यांग", "विकलांग", "వికలాంగ"),
    "employment": ("job", "jobs", "employment", "skill", "training", "unemployed", "career", "रोजगार", "नौकरी", "कौशल", "प्रशिक्षण", "ఉద్యోగం"),
    "finance": ("bank", "insurance", "pension", "savings", "financial", "jan dhan", "बैंक", "बीमा", "बचत", "जन धन"),
}

SCRIPT_RANGES: tuple[tuple[str, int, int], ...] = (
    ("hi", 0x0900, 0x097F),
    ("bn", 0x0980, 0x09FF),
    ("pa", 0x0A00, 0x0A7F),
    ("gu", 0x0A80, 0x0AFF),
    ("or", 0x0B00, 0x0B7F),
    ("ta", 0x0B80, 0x0BFF),
    ("te", 0x0C00, 0x0C7F),
    ("kn", 0x0C80, 0x0CFF),
    ("ml", 0x0D00, 0x0D7F),
)

LOCALIZED_ASK: dict[str, dict[str, str]] = {
    "en": {
        "greeting": "Hello{name}! ",
        "ask_state": "Which state or union territory do you live in?",
        "ask_occupation": "What is your primary occupation (for example: farmer, student, business owner, worker, or retired)?",
        "ask_age": "How old are you?",
        "ask_income": "Approximately what is your annual household income in INR (for example: 90,000 or 2 lakh)?",
        "ask_landholding": "How much agricultural land does your family cultivate (in hectares or acres)?",
        "ask_education": "What is your current education level (higher secondary, undergraduate, diploma, or postgraduate)?",
        "confirm": "I have captured your profile details below. Please review and edit anything if needed, then click Confirm & Find Schemes.",
        "results": "I checked all {total} schemes against your profile: {likely} likely eligible, {possible} needing more information, and {ineligible} not eligible.",
        "search_found": "I found {count} schemes matching your search.",
        "search_empty": "I could not find exact schemes matching those filters. Try broadening your query or ask me to check your personal eligibility.",
    },
    "hi": {
        "greeting": "नमस्ते{name}! ",
        "ask_state": "आप किस राज्य या केंद्र शासित प्रदेश में रहते हैं?",
        "ask_occupation": "आपका मुख्य व्यवसाय क्या है (जैसे किसान, छात्र, व्यवसाय, श्रमिक, या सेवानिवृत्त)?",
        "ask_age": "आपकी उम्र कितने वर्ष है?",
        "ask_income": "आपके परिवार की अनुमानित वार्षिक आय (रुपये में) कितनी है?",
        "ask_landholding": "आपके पास कितनी कृषि भूमि है (हेक्टेयर या एकड़ में)?",
        "ask_education": "आपकी वर्तमान शिक्षा का स्तर क्या है (12वीं / हायर सेकेंडरी, स्नातक / अंडरग्रेजुएट, डिप्लोमा, या स्नातकोत्तर)?",
        "confirm": "मैंने आपकी जानकारी नीचे दर्ज कर ली है। कृपया विवरण जांचें और 'योजनाएं खोजें' पर क्लिक करें।",
        "results": "आपकी प्रोफ़ाइल के आधार पर कुल {total} योजनाओं की जांच की गई: {likely} संभावित रूप से पात्र, {possible} के लिए अतिरिक्त जानकारी आवश्यक, और {ineligible} अपात्र।",
        "search_found": "आपकी खोज से मेल खाने वाली {count} योजनाएं मिलीं।",
        "search_empty": "इस खोज के लिए कोई योजना नहीं मिली। कृपया अलग शब्दों से खोजें।",
    },
    "te": {
        "greeting": "నమస్కారం{name}! ",
        "ask_state": "మీరు ఏ రాష్ట్రంలో (ఉదా. ఆంధ్రప్రదేశ్ లేదా తెలంగాణ) నివసిస్తున్నారు?",
        "ask_occupation": "మీ ప్రధాన వృత్తి ఏమిటి (రైతు, విద్యార్థి, వ్యాపారం, కార్మికుడు, లేదా విశ్రాంత)?",
        "ask_age": "మీ వయసు ఎంత?",
        "ask_income": "మీ కుటుంబ వార్షిక ఆదాయం సుమారు ఎంత?",
        "ask_landholding": "మీకు ఎంత వ్యవసాయ భూమి ఉంది (హెక్టార్లు లేదా ఎకరాలలో)?",
        "ask_education": "మీ ప్రస్తుత విద్యార్హత ఏమిటి (ఇంటర్మీడియట్ / హయ్యర్ సెకండరీ, అండర్ గ్రాడ్యుయేట్ / డిగ్రీ, డిప్లొమా, లేదా పోస్ట్ గ్రాడ్యుయేట్)?",
        "confirm": "మీ వివరాలు క్రింద నమోదు చేశాను. దయచేసి సరిచూసి 'నిర్ధారించి పథకాలు చూడండి' పై క్లిక్ చేయండి.",
        "results": "మీ వివరాల ఆధారంగా {total} పథకాలను పరిశీలించాము: {likely} అర్హత ఉండే అవకాశం ఉంది, {possible} మరిన్ని వివరాలు అవసరం.",
        "search_found": "మీ శోధనకు సరిపోయే {count} పథకాలు కనిపించాయి.",
        "search_empty": "ఈ వివరాలకు సరిపోయే పథకాలు దొరకలేదు.",
    },
    "kn": {
        "greeting": "ನಮಸ್ಕಾರ{name}! ",
        "ask_state": "ನೀವು ಯಾವ ರಾಜ್ಯದಲ್ಲಿ ವಾಸಿಸುತ್ತಿದ್ದೀರಿ?",
        "ask_occupation": "ನಿಮ್ಮ ಮುಖ್ಯ ವೃತ್ತಿ ಏನು (ರೈತ, ವಿದ್ಯಾರ್ಥಿ, ವ್ಯಾಪಾರ, ಕಾರ್ಮಿಕ, ಅಥವಾ ನಿವೃತ್ತ)?",
        "ask_age": "ನಿಮ್ಮ ವಯಸ್ಸು ಎಷ್ಟು?",
        "ask_income": "ನಿಮ್ಮ ಕುಟುಂಬದ ವಾರ್ಷಿಕ ಆದಾಯ ಅಂದಾಜು ಎಷ್ಟು?",
        "ask_landholding": "ನಿಮ್ಮ ಬಳಿ ಎಷ್ಟು ಕೃಷಿ ಭೂಮಿ ಇದೆ?",
        "confirm": "ನಿಮ್ಮ ವಿವರಗಳನ್ನು ಕೆಳಗೆ ದಾಖಲಿಸಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಖಚಿತಪಡಿಸಿ.",
        "results": "ಒಟ್ಟು {total} ಯೋಜನೆಗಳನ್ನು ಪರಿಶೀಲಿಸಲಾಗಿದೆ: {likely} ಅರ್ಹವಾಗಬಹುದು, {possible} ಹೆಚ್ಚಿನ ಮಾಹಿತಿ ಅಗತ್ಯವಿದೆ.",
        "search_found": "ನಿಮ್ಮ ಹುಡುಕಾಟಕ್ಕೆ {count} ಯೋಜನೆಗಳು ಕಂಡುಬಂದಿವೆ.",
        "search_empty": "ಈ ಹುಡುಕಾಟಕ್ಕೆ ಯಾವುದೇ ಯೋಜನೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ.",
    },
    "mr": {
        "greeting": "नमस्कार{name}! ",
        "ask_state": "तुम्ही कोणत्या राज्यात राहता?",
        "ask_occupation": "तुमचा मुख्य व्यवसाय काय आहे (शेतकरी, विद्यार्थी, व्यवसाय, कामगार, किंवा निवृत्त)?",
        "ask_age": "तुमचे वय किती आहे?",
        "ask_income": "तुमच्या कुटुंबाचे अंदाजे वार्षिक उत्पन्न किती आहे?",
        "ask_landholding": "तुमच्याकडे किती शेतजमीन आहे (हेक्टर किंवा एकरमध्ये)?",
        "confirm": "तुमची माहिती खाली नोंदवली आहे. कृपया तपासून पुष्टी करा आणि योजना पहा.",
        "results": "तुमच्या प्रोफाइलनुसार एकूण {total} योजना तपासल्या: {likely} पात्र असण्याची शक्यता, {possible} अधिक माहिती आवश्यक.",
        "search_found": "तुमच्या शोधाशी जुळणाऱ्या {count} योजना सापडल्या.",
        "search_empty": "या शोधासाठी कोणतीही योजना आढळली नाही.",
    },
    "ta": {
        "greeting": "வணக்கம்{name}! ",
        "ask_state": "நீங்கள் எந்த மாநிலத்தில் வசிக்கிறீர்கள்?",
        "ask_occupation": "உங்கள் முதன்மை தொழில் என்ன (விவசாயி, மாணவர், தொழில், தொழிலாளர், அல்லது ஓய்வுபெற்றவர்)?",
        "ask_age": "உங்கள் வயது என்ன?",
        "ask_income": "உங்கள் குடும்பத்தின் ஆண்டு வருமானம் எவ்வளவு?",
        "ask_landholding": "உங்களிடம் எவ்வளவு விவசாய நிலம் உள்ளது?",
        "confirm": "உங்கள் விவரங்கள் கீழே சேர்க்கப்பட்டுள்ளன. தயவுசெய்து சரிபார்த்து உறுதிப்படுத்தவும்.",
        "results": "{total} திட்டங்கள் சரிபார்க்கப்பட்டன: {likely} தகுதியானவை, {possible} கூடுதல் தகவல் தேவை.",
        "search_found": "உங்கள் தேடலுக்கு {count} திட்டங்கள் கிடைத்துள்ளன.",
        "search_empty": "இந்தத் தேடலுக்குத் திட்டங்கள் எதுவும் கிடைக்கவில்லை.",
    },
    "bn": {
        "greeting": "নমস্কার{name}! ",
        "ask_state": "আপনি কোন রাজ্যে থাকেন?",
        "ask_occupation": "আপনার প্রধান পেশা কী (কৃষক, শিক্ষার্থী, ব্যবসা, শ্রমিক, বা অবসরপ্রাপ্ত)?",
        "ask_age": "আপনার বয়স কত?",
        "ask_income": "আপনার পরিবারের আনুমানিক বার্ষিক আয় কত?",
        "ask_landholding": "আপনার কতটুকু কৃষিজমি আছে?",
        "confirm": "আপনার তথ্য নিচে সংরক্ষিত হয়েছে। অনুগ্রহ করে যাচাই করে নিশ্চিত করুন।",
        "results": "মোট {total}টি প্রকল্প যাচাই করা হয়েছে: {likely}টি যোগ্য হতে পারে, {possible}টির জন্য আরও তথ্য প্রয়োজন।",
        "search_found": "আপনার অনুসন্ধানের সাথে মিলে এমন {count}টি প্রকল্প পাওয়া গেছে।",
        "search_empty": "এই অনুসন্ধানে কোনো প্রকল্প পাওয়া যায়নি।",
    },
    "ml": {
        "greeting": "നമസ്കാരം{name}! ",
        "ask_state": "നിങ്ങൾ ഏത് സംസ്ഥാനത്താണ് താമസിക്കുന്നത്?",
        "ask_occupation": "നിങ്ങളുടെ പ്രധാന തൊഴിൽ എന്താണ് (കർഷകൻ, വിദ്യാർത്ഥി, ബിസിനസ്, തൊഴിലാളി, വിരമിച്ചയാൾ)?",
        "ask_age": "നിങ്ങളുടെ പ്രായം എത്രയാണ്?",
        "ask_income": "നിങ്ങളുടെ കുടുംബത്തിന്റെ വാർഷിക വരുമാനം ഏകദേശം എത്രയാണ്?",
        "ask_landholding": "നിങ്ങൾക്ക് എത്ര കൃഷിഭൂമിയുണ്ട്?",
        "confirm": "നിങ്ങളുടെ വിവരങ്ങൾ താഴെ രേഖപ്പെടുത്തിയിട്ടുണ്ട്. ദയവായി പരിശോധിച്ച് സ്ഥിരീകരിക്കുക.",
        "results": "{total} പദ്ധതികൾ പരിശോധിച്ചു: {likely} യോഗ്യമാകാൻ സാധ്യത, {possible} കൂടുതൽ വിവരങ്ങൾ ആവശ്യമാണ്.",
        "search_found": "നിങ്ങളുടെ തിരയലുമായി പൊരുത്തപ്പെടുന്ന {count} പദ്ധതികൾ കണ്ടെത്തി.",
        "search_empty": "ഈ തിരയലിൽ പദ്ധതികളൊന്നും കണ്ടെത്തിയില്ല.",
    },
    "gu": {
        "greeting": "નમસ્તે{name}! ",
        "ask_state": "તમે કયા રાજ્યમાં રહો છો?",
        "ask_occupation": "તમારો મુખ્ય વ્યવસાય શું છે (ખેડૂત, વિદ્યાર્થી, વ્યવસાય, કામદાર, કે નિવૃત્ત)?",
        "ask_age": "તમારી ઉંમર કેટલી છે?",
        "ask_income": "તમારા પરિવારની અંદાજિત વાર્ષિક આવક કેટલી છે?",
        "ask_landholding": "તમારી પાસે કેટલી ખેતીની જમીન છે?",
        "confirm": "તમારી વિગતો નીચે નોંધવામાં આવી છે. કૃપા કરીને ચકાસીને પુષ્ટિ કરો.",
        "results": "કુલ {total} યોજનાઓ તપાસી: {likely} પાત્ર હોઈ શકે, {possible} વધુ માહિતી જરૂરી.",
        "search_found": "તમારી શોધ મુજબ {count} યોજનાઓ મળી છે.",
        "search_empty": "આ શોધ માટે કોઈ યોજના મળી નથી.",
    },
    "pa": {
        "greeting": "ਸਤ ਸ੍ਰੀ ਅਕਾਲ{name}! ",
        "ask_state": "ਤੁਸੀਂ ਕਿਸ ਰਾਜ ਵਿੱਚ ਰਹਿੰਦੇ ਹੋ?",
        "ask_occupation": "ਤੁਹਾਡਾ ਮੁੱਖ ਕਿੱਤਾ ਕੀ ਹੈ (ਕਿਸਾਨ, ਵਿਦਿਆਰਥੀ, ਵਪਾਰ, ਮਜ਼ਦੂਰ, ਜਾਂ ਸੇਵਾਮੁਕਤ)?",
        "ask_age": "ਤੁਹਾਡੀ ਉਮਰ ਕਿੰਨੀ ਹੈ?",
        "ask_income": "ਤੁਹਾਡੇ ਪਰਿਵਾਰ ਦੀ ਅੰਦਾਜ਼ਨ ਸਾਲਾਨਾ ਆਮਦਨ ਕਿੰਨੀ ਹੈ?",
        "ask_landholding": "ਤੁਹਾਡੇ ਕੋਲ ਕਿੰਨੀ ਖੇਤੀਬਾੜੀ ਜ਼ਮੀਨ ਹੈ?",
        "confirm": "ਤੁਹਾਡੀ ਜਾਣਕਾਰੀ ਹੇਠਾਂ ਦਰਜ ਕੀਤੀ ਗਈ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਜਾਂਚ ਕੇ ਪੁਸ਼ਟੀ ਕਰੋ।",
        "results": "ਕੁੱਲ {total} ਸਕੀਮਾਂ ਦੀ ਜਾਂਚ ਕੀਤੀ ਗਈ: {likely} ਯੋਗ ਹੋ ਸਕਦੀਆਂ ਹਨ, {possible} ਲਈ ਹੋਰ ਜਾਣਕਾਰੀ ਲੋੜੀਂਦੀ ਹੈ।",
        "search_found": "ਤੁਹਾਡੀ ਖੋਜ ਨਾਲ ਮਿਲਦੀਆਂ {count} ਸਕੀਮਾਂ ਮਿਲੀਆਂ ਹਨ।",
        "search_empty": "ਇਸ ਖੋਜ ਲਈ ਕੋਈ ਸਕੀਮ ਨਹੀਂ ਮਿਲੀ।",
    },
    "or": {
        "greeting": "ନମସ୍କାର{name}! ",
        "ask_state": "ଆପଣ କେଉଁ ରାଜ୍ୟରେ ରୁହନ୍ତି?",
        "ask_occupation": "ଆପଣଙ୍କର ମୁଖ୍ୟ ବୃତ୍ତି କଣ (ଚାଷୀ, ଛାତ୍ର, ବ୍ୟବସାୟ, ଶ୍ରମିକ, କିମ୍ବା ଅବସରପ୍ରାପ୍ତ)?",
        "ask_age": "ଆପଣଙ୍କ ବୟସ କେତେ?",
        "ask_income": "ଆପଣଙ୍କ ପରିବାରର ଆନୁମାନିକ ବାର୍ଷିକ ଆୟ କେତେ?",
        "ask_landholding": "ଆପଣଙ୍କ ପାଖରେ କେତେ ଚାଷ ଜମି ଅଛି?",
        "confirm": "ଆପଣଙ୍କ ବିବରଣୀ ତଳେ ଦର୍ଶାଯାଇଛି। ଦୟାକରି ଯାଞ୍ଚ କରି ନିଶ୍ଚିତ କରନ୍ତୁ।",
        "results": "ମୋଟ {total}ଟି ଯୋଜନା ଯାଞ୍ଚ କରାଯାଇଛି: {likely}ଟି ଯୋଗ୍ୟ ହୋଇପାରେ, {possible}ଟି ପାଇଁ ଅଧିକ ତଥ୍ୟ ଆବଶ୍ୟକ।",
        "search_found": "ଆପଣଙ୍କ ସନ୍ଧାନ ଅନୁସାରେ {count}ଟି ଯୋଜନା ମିଳିଛି।",
        "search_empty": "ଏହି ସନ୍ଧାନ ପାଇଁ କୌଣସି ଯୋଜନା ମିଳିଲା ନାହିଁ।",
    },
}


def detect_explicit_language(text: str, preferred: str = "en") -> str | None:
    for lang_code, start, end in SCRIPT_RANGES:
        if any(start <= ord(ch) <= end for ch in text):
            # Marathi vs Hindi share Devanagari; preserve mr if user selected mr or used Marathi terms
            if lang_code == "hi" and (
                preferred == "mr"
                or any(w in text for w in ("शेतकरी", "तुम्ही", "राज्य", "उत्पन्न", "माझं", "मी"))
            ):
                return "mr"
            return lang_code
    lower = text.lower()
    if any(w in lower for w in ("naaku", "raitu", "nenu", "cheppandi", "kavali", "unnayo", "vayasu")):
        return "te"
    if any(
        w in lower
        for w in (
            "namaste",
            "mera ",
            "meri ",
            "mere ",
            "umar",
            "umra",
            "kisan",
            "saal",
            "parivaar",
            "parivar",
            "dhoond",
            "dhund",
            "hoon",
            "chahiye",
            "batao",
            "dikhao",
            "yojana",
            "jile",
        )
    ) or re.search(r"\b(sal|varsh|vars|hun|hu|hai|main|ka|liye|chhatra|chatra|dhundh)\b", lower):
        return "hi"
    return None


def detect_script_language(text: str, preferred: str = "en") -> str:
    explicit = detect_explicit_language(text, preferred=preferred)
    if explicit:
        return explicit
    return resolve_language(preferred).code


def _infer_prior_language(history: list[Any] | None) -> str | None:
    if not history:
        return None
    for turn in reversed(history):
        content = getattr(turn, "content", None) or (turn.get("content") if isinstance(turn, dict) else "")
        if not content:
            continue
        explicit = detect_explicit_language(str(content))
        if explicit:
            return explicit
    return None


def _extract_name(text: str) -> str | None:
    patterns = (
        r"(?:my name is|i am called)\s+([A-Za-z]{2,30})",
        r"(?:mera naam|mera name|मेरा नाम)\s+([A-Za-z\u0900-\u097F]{2,30})",
        r"(?:naa peru|నా పేరు)\s+([A-Za-z\u0C00-\u0C7F]{2,30})",
    )
    for pat in patterns:
        match = re.search(pat, text, re.IGNORECASE)
        if match:
            candidate = match.group(1).strip()
            if candidate.lower() not in {"a", "an", "the", "farmer", "student", "from", "hai"}:
                return candidate.capitalize()
    return None


def _extract_number_amount(text: str) -> int | None:
    lower = text.lower().replace(",", "")
    # Explicit lakh / lac / crore / thousand patterns near income cues
    lakh_match = re.search(
        r"(\d+(?:\.\d+)?)\s*(?:lakh|lakhs|lac|lacs|लाख|లక్ష|లక్షలు)\b", lower
    )
    if lakh_match:
        return int(float(lakh_match.group(1)) * 100_000)

    k_match = re.search(
        r"(?:income|aay|aadayam|earning|salary|earn|Rs\.?|INR|₹|रुपये|आदాయం|आय)[^\d]{0,20}(\d+(?:\.\d+)?)\s*(?:k|thousand|hazaar|hazar|हजार|వేలు)\b",
        lower,
    )
    if k_match:
        return int(float(k_match.group(1)) * 1_000)

    plain_match = re.search(
        r"(?:income|aay|aadayam|earning|salary|earn|annual(?:ly)?|rupees|inr|rs\.?|₹|आय|ఆదాయం)\D{0,24}(\d{4,9})\b",
        lower,
    )
    if plain_match:
        return int(plain_match.group(1))

    # Reverse order: "90000 annual income"
    rev_match = re.search(
        r"\b(\d{4,9})\s*(?:inr|rs|rupees|per year|per annum|annual|yearly|a year)\b",
        lower,
    )
    if rev_match:
        return int(rev_match.group(1))

    if re.search(r"\b(?:no|zero|nil|0)\s*(?:family\s*)?(?:income|aay|earning|aadayam|आय)\b", lower) or re.search(r"(?:income|aay|आय)\s*(?:is|hai|:|=)?\s*(?:0|zero|nil|nahi|नहीं)\b", lower):
        return 0

    return None


def _extract_age(text: str) -> int | None:
    lower = text.lower()
    patterns = (
        r"\b(\d{1,3})\s*(?:years?(?:\s*old)?|yrs?(?:\s*old)?|yr\s*old|-year-old|saal|sal|varsh|vars|baras|साल|वर्ष|సంవత్సరాలు|ವರ್ಷ|வருடம்|বছর)\b",
        r"(?:age|umar|umra|vayasu|उम्र|वयः|వయసు|ವಯಸ್ಸು)\s*(?:is|hai|ki|:|=)?\s*(\d{1,3})\b",
        r"\bi\s*(?:am|'m)\s*(\d{1,3})\b",
    )
    for pat in patterns:
        match = re.search(pat, lower)
        if match:
            age = int(match.group(1))
            if 0 <= age <= 120:
                return age
    return None


def _extract_state(text: str) -> str | None:
    lower = text.lower()
    for alias, canonical in sorted(STATE_ALIASES.items(), key=lambda item: -len(item[0])):
        if len(alias) <= 3:
            if re.search(rf"\b{re.escape(alias)}\b", lower):
                return canonical
        elif alias in lower:
            return canonical
    # Only match 2-letter codes case-sensitively so Hindi postposition 'ka' never maps to Karnataka
    for code, canonical in UPPERCASE_STATE_CODES.items():
        if re.search(rf"\b{re.escape(code)}\b", text):
            return canonical
    return None


def _extract_landholding(text: str) -> float | None:
    lower = text.lower()
    ha = re.search(r"(\d+(?:\.\d+)?)\s*(?:hectare|hectares|ha|हेक्टेयर)\b", lower)
    if ha:
        return round(float(ha.group(1)), 2)
    acre = re.search(r"(\d+(?:\.\d+)?)\s*(?:acre|acres|एकड़|ఎకరాలు)\b", lower)
    if acre:
        return round(float(acre.group(1)) * 0.404686, 2)
    return None


def extract_profile_from_text(text: str) -> tuple[dict[str, Any], str | None]:
    lower = text.lower()
    extracted: dict[str, Any] = {}
    name = _extract_name(text)

    age = _extract_age(text)
    if age is not None:
        extracted["age"] = age

    state = _extract_state(text)
    if state:
        extracted["state"] = state

    income = _extract_number_amount(text)
    if income is not None:
        extracted["income"] = income

    land = _extract_landholding(text)
    if land is not None:
        extracted["landholding"] = land

    if any(w in lower for w in ("rural", "village", "gramin", "gaon", "gaav", "gramam", "गाँव", "गांव", "ग्रामीण", "గ్రామీణ", "ಗ್ರಾಮೀಣ")):
        extracted["residence"] = "rural"
    elif any(w in lower for w in ("urban", "city", "town", "metro", "shahari", "शहरी", "నగర", "ನಗರ")):
        extracted["residence"] = "urban"

    if re.search(r"\b(not|no|never)\b.{0,18}\b(farmer|farming)\b", lower):
        extracted["farmer"] = False
    elif any(w in lower for w in ("farmer", "kisan", "kisaan", "raitu", "rythu", "farming", "agricultur", "किसान", "రైతు", "ರೈತ", "शेतकरी", "விவசாயி", "কৃষক", "കർഷകൻ", "ખેડૂત", "ਕਿਸਾਨ", "ଚାଷୀ")):
        extracted["occupation"] = "farmer"
        extracted["farmer"] = True
    elif re.search(r"\b(not|no)\b.{0,15}\bstudent\b", lower):
        extracted["student"] = False
    elif any(w in lower for w in ("student", "chhatra", "chatra", "chhatr", "chhatri", "vidyarthi", "vidyardhi", "studying in", "college", "university", "scholarship", "छात्र", "विद्यार्थी", "విద్యార్థి", "ವಿದ್ಯಾರ್ಥಿ", "மாணவர்", "ছাত্র")):
        extracted["occupation"] = "student"
        extracted["student"] = True
    elif any(w in lower for w in ("street vendor", "hawker", "thela", "svanidhi")):
        extracted["occupation"] = "business"
        extracted["street_vendor"] = True
    elif any(w in lower for w in ("entrepreneur", "business", "msme", "shopkeeper", "vyapari", "startup", "व्यवसाय", "వ్యాపారం")):
        extracted["occupation"] = "business"
        extracted["employment"] = "self_employed"
    elif any(w in lower for w in ("retired", "pensioner", "सेवानिवृत्त", "విశ్రాంత")):
        extracted["occupation"] = "retired"
        extracted["employment"] = "retired"
    elif any(w in lower for w in ("unemployed", "jobless", "looking for job", "बेरोजगार")):
        extracted["occupation"] = "unemployed"
        extracted["employment"] = "unemployed"
    elif any(w in lower for w in ("worker", "artisan", "craftsman", "mazdoor", "labour", "मजदूर", "కార్మికుడు")):
        extracted["occupation"] = "worker"
    elif any(w in lower for w in ("homemaker", "housewife", "गृहिणी")):
        extracted["occupation"] = "homemaker"

    if any(w in lower for w in ("postgraduate", "masters", "m.tech", "mtech", "mba", "msc", "phd", "स्नातकोत्तर", "एमए", "एमएससी", "एमटेक")):
        extracted["education"] = "postgraduate"
    elif any(w in lower for w in ("undergraduate", "college", "university", "btech", "b.tech", "degree", "b.sc", "b.a", "graduation", "स्नातक", "बीए", "बीएससी", "बीकॉम", "बीटेक")):
        extracted["education"] = "undergraduate"
    elif any(w in lower for w in ("diploma", "iti", "polytechnic", "डिप्लोमा")):
        extracted["education"] = "diploma"
    elif any(w in lower for w in ("12th", "higher secondary", "intermediate", "inter ", "हायर सेकेंडरी", "उच्च माध्यमिक", "12वीं")):
        extracted["education"] = "higher_secondary"
    elif any(w in lower for w in ("10th", "secondary school", "matric", "दसवीं")):
        extracted["education"] = "secondary"
    elif any(w in lower for w in ("primary school", "5th class")):
        extracted["education"] = "primary"

    if re.search(r"\b(not|no|above)\b.{0,15}\bbpl\b", lower) or re.search(r"\bapl\b", lower):
        extracted["bpl"] = False
    elif any(w in lower for w in ("bpl", "below poverty line", "बीपीएल", "antyodaya")):
        extracted["bpl"] = True

    if any(w in lower for w in ("widow", "widowed", "विधवा", "వితంతువు")):
        extracted["gender"] = "female"
        extracted["marital_status"] = "widowed"
    elif any(w in lower for w in ("woman", "women", "female", "girl", "pregnant", "mother", "mahila", "aurat", "महिला", "మహిళ", "ಮಹಿಳೆ", "பெண்", "মহিলা", "സ്ത്രീ", "મહિલા", "ਔਰਤ", "ମହିଳା")):
        extracted["gender"] = "female"
    elif re.search(r"\b(male|man|boy|gentleman|purush|पुरुष)\b", lower):
        extracted["gender"] = "male"

    if any(w in lower for w in ("pregnant", "expecting baby", "recent birth", "maternity", "गर्भवती")):
        extracted["pregnancy_or_recent_birth"] = True

    if any(w in lower for w in ("girl child", "daughter under 10", "daughter under ten", "beti")):
        extracted["daughter_under_ten"] = True

    if re.search(r"\b(no|not|without|don't have|do not have|nahi|नहीं)\b.{0,22}\b(disability|disabled|divyang|pwd|handicapped|दिव्यांग|विकलांग)\b", lower):
        extracted["disability"] = False
    elif any(w in lower for w in ("disability", "disabled", "divyang", "pwd", "handicapped", "दिव्यांग", "विकलांग", "వికలాంగ")):
        extracted["disability"] = True

    if re.search(r"\b(sc|scheduled caste|dalit)\b", lower):
        extracted["social_category"] = "sc"
    elif re.search(r"\b(st|scheduled tribe|adivasi)\b", lower):
        extracted["social_category"] = "st"
    elif re.search(r"\bobc\b", lower):
        extracted["social_category"] = "obc"
    elif re.search(r"\bews\b", lower):
        extracted["social_category"] = "ews"
    elif re.search(r"\b(general|unreserved|open category|सामान्य)\b", lower):
        extracted["social_category"] = "general"

    if re.search(
        r"\b(not|no|never|don't|do not|neither)\b.{0,28}\b(minority|minorities|अल्पसंख्यक)\b",
        lower,
    ) or "अल्पसंख्यक नहीं" in text:
        extracted["minority"] = False
    elif any(w in lower for w in ("minority", "muslim", "christian", "sikh", "buddhist", "jain", "parsi", "अल्पसंख्यक")):
        extracted["minority"] = True

    return extracted, name


def detect_search_intent(
    text: str, newly_extracted: dict[str, Any], current_profile: dict[str, Any]
) -> SearchFiltersOut | None:
    lower = text.lower()
    # Explicit catalog search phrases when user isn't giving personal age/income/first-person profile
    is_first_person_profile = bool(
        re.search(r"\b(i am|i'm|my |mera |meri |mere |nenu |naaku |main )\b", lower)
        and (
            "age" in newly_extracted
            or "income" in newly_extracted
            or "landholding" in newly_extracted
            or bool(current_profile)
        )
    )
    if is_first_person_profile:
        return None

    search_verbs = (
        "show schemes",
        "list schemes",
        "search schemes",
        "browse schemes",
        "schemes for",
        "yojana for",
        "scholarships for",
        "योजना दिखाओ",
        "योजनाएं दिखाओ",
        "योजना बताओ",
        "योजनाएं बताओ",
        "के लिए योजना",
        "పథకాలు చూపించు",
    )
    has_scheme_noun = any(w in lower for w in ("schemes", "yojana", "योजना", "योजनाएं", "పథకాలు"))
    if not any(v in lower for v in search_verbs) and not (
        has_scheme_noun and not any(k in newly_extracted for k in ("age", "income"))
    ):
        return None

    matched_category: str | None = None
    for cat_id, words in CATEGORY_KEYWORDS.items():
        if any(w in lower for w in words):
            matched_category = cat_id
            break

    matched_state = _extract_state(text)
    level = "central" if "central" in lower else ("state" if matched_state and "state" in lower else None)
    if not matched_category and not matched_state:
        return None

    return SearchFiltersOut(
        q="",
        category=matched_category,
        state=matched_state,
        level=level,
    )


def validate_profile_dict(raw: dict[str, Any]) -> dict[str, Any]:
    allowed_fields = set(Profile.model_fields.keys())
    filtered = {k: v for k, v in raw.items() if k in allowed_fields and v is not None}
    try:
        validated = Profile(**filtered)
        return validated.model_dump(exclude_none=True)
    except ValidationError:
        # Drop any single invalid field safely without discarding valid ones
        safe: dict[str, Any] = {}
        for key, value in filtered.items():
            try:
                Profile(**{key: value})
                safe[key] = value
            except ValidationError:
                continue
        return safe


def compute_missing_fields(profile_data: dict[str, Any]) -> list[str]:
    missing: list[str] = []
    if "state" not in profile_data:
        missing.append("state")
    if "occupation" not in profile_data and "student" not in profile_data and "farmer" not in profile_data:
        missing.append("occupation")
    if "age" not in profile_data:
        missing.append("age")
    if "income" not in profile_data and "bpl" not in profile_data:
        missing.append("income")
    if profile_data.get("farmer") is True and "landholding" not in profile_data:
        missing.append("landholding")
    if profile_data.get("student") is True and "education" not in profile_data:
        missing.append("education")
    return missing


async def run_conversation_turn(
    db: Session,
    provider: VoiceProvider,
    message: str,
    language: str,
    existing_profile: dict[str, Any],
    confirmed: bool,
    history: list[Any] | None = None,
) -> ConverseResponse:
    pref_code = resolve_language(language).code
    explicit_lang = detect_explicit_language(message, preferred=pref_code)
    prior_lang = _infer_prior_language(history)
    if explicit_lang:
        reply_lang = explicit_lang
    elif pref_code != "en":
        reply_lang = pref_code
    elif prior_lang and not re.search(r"\b(in english|speak english|switch to english)\b", message.lower()):
        reply_lang = prior_lang
    else:
        reply_lang = "en"
    detected_lang = reply_lang
    copy = LOCALIZED_ASK.get(reply_lang, LOCALIZED_ASK["en"])

    # 1. Extract fields deterministically first (<2ms, offline-safe, zero loop errors)
    heuristic_fields, extracted_name = extract_profile_from_text(message)
    bare_num = re.fullmatch(r"\s*(\d{1,9})\s*[।.]?\s*", message.replace(",", ""))
    if bare_num and not heuristic_fields:
        num_val = int(bare_num.group(1))
        if 1 <= num_val <= 120 and "age" not in existing_profile:
            heuristic_fields["age"] = num_val
        elif (num_val >= 500 or num_val == 0) and "income" not in existing_profile:
            heuristic_fields["income"] = num_val

    # 2. Only fall back to LLM extraction when heuristics found nothing and not confirming
    llm_fields: dict[str, Any] = {}
    if provider.configured and not heuristic_fields and not confirmed and len(message.strip()) > 6:
        try:
            llm_raw = await provider.extract_structured_profile(
                message, reply_lang, existing_profile
            )
            if isinstance(llm_raw, dict):
                if not extracted_name and isinstance(llm_raw.get("user_name"), str):
                    extracted_name = llm_raw["user_name"][:30]
                llm_fields = llm_raw
        except Exception:
            llm_fields = {}

    merged_new = validate_profile_dict({**llm_fields, **heuristic_fields})
    merged_profile = validate_profile_dict({**existing_profile, **merged_new})

    # 3. Check if this is a direct Scheme Explorer voice/text search request
    search_filters = detect_search_intent(message, merged_new, existing_profile)
    if search_filters and not confirmed and not existing_profile:
        filters = []
        if search_filters.category:
            filters.append(Scheme.category_id == search_filters.category)
        if search_filters.state:
            filters.append(or_(Scheme.state == search_filters.state, Scheme.state.is_(None)))
        if search_filters.level:
            filters.append(Scheme.level == search_filters.level)
        if search_filters.q:
            filters.append(Scheme.name.ilike(f"%{search_filters.q}%"))

        schemes = db.scalars(
            select(Scheme).where(*filters).order_by(Scheme.featured.desc(), Scheme.name).limit(9)
        ).all()
        summaries = [SchemeSummary.model_validate(s) for s in schemes]
        reply = (
            copy["search_found"].format(count=len(summaries))
            if summaries
            else copy["search_empty"]
        )
        return ConverseResponse(
            reply=reply,
            detected_language=detected_lang,
            intent="search",
            user_name=extracted_name,
            extracted_profile=merged_profile,
            newly_extracted=merged_new,
            missing_fields=[],
            ready_for_confirmation=False,
            search_filters=search_filters,
            search_results=summaries,
            recommendations=None,
            provider=provider.name,
        )

    # 4. Identify missing fields and never fabricate answers
    missing_fields = compute_missing_fields(merged_profile)
    greeting = (
        copy["greeting"].format(name=f" {extracted_name}" if extracted_name else "")
        if not existing_profile
        else ""
    )

    # 5. If user confirmed, run the REAL eligibility engine
    if confirmed:
        validated = Profile(**merged_profile)
        all_schemes = db.scalars(
            select(Scheme).options(noload(Scheme.documents), noload(Scheme.sources))
        ).all()
        eligibility_out: EligibilityOut = rank(all_schemes, validated, limit=120)
        likely_count = eligibility_out.counts[Status.LIKELY]
        possible_count = eligibility_out.counts[Status.POSSIBLE]
        ineligible_count = eligibility_out.counts[Status.INELIGIBLE]
        top_names = [
            item.scheme.name
            for item in eligibility_out.items
            if item.status == Status.LIKELY
        ][:3]
        reply = copy["results"].format(
            total=sum(eligibility_out.counts.values()),
            likely=likely_count,
            possible=possible_count,
            ineligible=ineligible_count,
        )
        if top_names:
            reply += " " + ", ".join(top_names) + "."
        return ConverseResponse(
            reply=reply,
            detected_language=detected_lang,
            intent="eligibility",
            user_name=extracted_name,
            extracted_profile=merged_profile,
            newly_extracted=merged_new,
            missing_fields=missing_fields,
            ready_for_confirmation=False,
            recommendations=eligibility_out,
            provider=provider.name,
        )

    # 6. Ask only genuinely missing fields; never repeat captured fields or loop
    core_missing = [f for f in missing_fields if f in {"state", "occupation", "age"}]
    if core_missing or len(missing_fields) >= 2:
        asks = [copy[f"ask_{field}"] for field in missing_fields[:2] if f"ask_{field}" in copy]
        reply = (greeting + " ".join(asks)).strip()
        return ConverseResponse(
            reply=reply,
            detected_language=detected_lang,
            intent="clarify",
            user_name=extracted_name,
            extracted_profile=merged_profile,
            newly_extracted=merged_new,
            missing_fields=missing_fields,
            ready_for_confirmation=False,
            provider=provider.name,
        )

    if missing_fields:
        next_q = copy.get(f"ask_{missing_fields[0]}", "")
        reply = f"{greeting}{copy['confirm']}"
        if next_q and len(missing_fields) <= 2:
            reply = f"{greeting}{next_q} {copy['confirm']}"
        return ConverseResponse(
            reply=reply.strip(),
            detected_language=detected_lang,
            intent="eligibility",
            user_name=extracted_name,
            extracted_profile=merged_profile,
            newly_extracted=merged_new,
            missing_fields=missing_fields,
            ready_for_confirmation=True,
            provider=provider.name,
        )

    return ConverseResponse(
        reply=(greeting + copy["confirm"]).strip(),
        detected_language=detected_lang,
        intent="eligibility",
        user_name=extracted_name,
        extracted_profile=merged_profile,
        newly_extracted=merged_new,
        missing_fields=[],
        ready_for_confirmation=True,
        provider=provider.name,
    )
