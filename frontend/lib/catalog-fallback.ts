import type { Category, Detail, Match, Page, Results, Scheme, Status } from "@/lib/api";

export const FALLBACK_CATEGORIES: Category[] = [
  {
    "id": "agriculture",
    "name": "Agriculture"
  },
  {
    "id": "disability",
    "name": "Disability Assistance"
  },
  {
    "id": "education",
    "name": "Education & Scholarships"
  },
  {
    "id": "employment",
    "name": "Employment"
  },
  {
    "id": "business",
    "name": "Entrepreneurship"
  },
  {
    "id": "finance",
    "name": "Financial Inclusion"
  },
  {
    "id": "health",
    "name": "Healthcare"
  },
  {
    "id": "housing",
    "name": "Housing"
  },
  {
    "id": "senior",
    "name": "Senior Citizens"
  },
  {
    "id": "women",
    "name": "Women & Child Welfare"
  }
];

export const FALLBACK_STATES: string[] = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal"
];

const FALLBACK_SEARCH_SYNONYMS: Record<string, string[]> = {"किसान": ["kisan", "farmer", "farming", "agriculture", "shetkari", "rythu"], "कृषि": ["agriculture", "farmer", "kisan", "krishi"], "छात्रवृत्ति": ["scholarship", "student", "post-matric", "pragati"], "छात्र": ["student", "scholarship", "education"], "शिक्षा": ["education", "scholarship", "student", "vidya"], "महिला": ["women", "woman", "mahila", "girl", "widow", "matru", "ladli", "subhadra", "lakhpati"], "आवास": ["housing", "awas", "home", "gramin"], "स्वास्थ्य": ["health", "ayushman", "hospital", "medical", "arogya"], "पेंशन": ["pension", "senior", "old age", "vaya"], "रोजगार": ["employment", "nrega", "skill", "apprenticeship", "kaushal", "career"], "व्यवसाय": ["business", "enterprise", "mudra", "msme", "vendor"], "व्यापार": ["business", "enterprise", "mudra", "msme"], "दिव्यांग": ["disability", "disabled", "divyang", "udid"], "बीमा": ["bima", "insurance", "suraksha", "jyoti", "fasal"], "बैंक": ["bank", "jan dhan", "savings"], "ऋण": ["loan", "credit", "mudra"], "गरीब": ["bpl"], "आयुष्मान": ["ayushman", "pm-jay"], "मुद्रा": ["mudra"], "उज्ज्वला": ["ujjwala"], "गर्भवती": ["pregnant", "maternity", "matru"], "कौशल": ["skill", "kaushal", "daksh"]};

export const FALLBACK_SCHEMES: Detail[] = [
  {
    "id": "pm-kisan",
    "name": "PM-KISAN · Pradhan Mantri Kisan Samman Nidhi",
    "description": "Direct income support for landholding farmer families (₹6,000/year; excludes institutional landholders and income-tax payers).",
    "benefits": "Direct income support for landholding farmer families (₹6,000/year; excludes institutional landholders and income-tax payers).",
    "category": {
      "id": "agriculture",
      "name": "Agriculture"
    },
    "level": "central",
    "state": null,
    "department": "Agriculture & Farmers Welfare",
    "featured": true,
    "demo": true,
    "application_process": "Visit pmkisan.gov.in (Farmers Corner → New Farmer Registration), verify Aadhaar + mobile OTP, submit land Khata/Khatauni details, and complete mandatory e-KYC (PM-KISAN excludes institutional landholders and income-tax payers).",
    "rules": [
      {
        "field": "farmer",
        "operator": "eq",
        "value": true
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      },
      {
        "field": "landholding",
        "operator": "gte",
        "value": 0.01
      }
    ],
    "documents": [
      {
        "name": "Landholding / cultivation record in applicant family name"
      },
      {
        "name": "Bank passbook enabled for Aadhaar-based DBT (NPCI seeded)"
      },
      {
        "name": "Identity & state residence verification"
      }
    ],
    "sources": [
      {
        "url": "https://pmkisan.gov.in/",
        "application_url": "https://pmkisan.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "pm-jay",
    "name": "Ayushman Bharat PM-JAY",
    "description": "₹5 Lakh annual hospital care cover for SECC/BPL/deprived families (seventy+ citizens covered under Vaya Vandana).",
    "benefits": "₹5 Lakh annual hospital care cover for SECC/BPL/deprived families (seventy+ citizens covered under Vaya Vandana).",
    "category": {
      "id": "health",
      "name": "Healthcare"
    },
    "level": "central",
    "state": null,
    "department": "National Health Authority",
    "featured": true,
    "demo": true,
    "application_process": "Check family eligibility at beneficiary.nha.gov.in using mobile/ration card/SECC ID, visit any empanelled public or private hospital's Arogya Mitra desk with photo ID, and obtain cashless pre-authorisation before treatment.",
    "rules": [
      {
        "field": "bpl",
        "operator": "eq",
        "value": true
      }
    ],
    "documents": [
      {
        "name": "PM-JAY / SECC family eligibility ID or Ration Card"
      },
      {
        "name": "Government identity proof of patient at empanelled hospital"
      },
      {
        "name": "Pre-authorisation & Arogya Mitra verification at hospital helpdesk"
      }
    ],
    "sources": [
      {
        "url": "https://nha.gov.in/PM-JAY",
        "application_url": "https://nha.gov.in/PM-JAY",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "pmay-g",
    "name": "Pradhan Mantri Awas Yojana – Gramin",
    "description": "Support for constructing a pucca rural home.",
    "benefits": "Support for constructing a pucca rural home.",
    "category": {
      "id": "housing",
      "name": "Housing"
    },
    "level": "central",
    "state": null,
    "department": "Rural Development",
    "featured": false,
    "demo": true,
    "application_process": "Confirm SECC 2011 / Awaas+ household priority status at your Gram Panchayat or pmayg.nic.in, submit Aadhaar-linked bank details and job card, and receive instalments across plinth, lintel, and roof geo-tagged stages.",
    "rules": [
      {
        "field": "residence",
        "operator": "eq",
        "value": "rural"
      },
      {
        "field": "bpl",
        "operator": "eq",
        "value": true
      }
    ],
    "documents": [
      {
        "name": "Household income certificate & non-pucca/ownership status declaration"
      },
      {
        "name": "Identity, residence & electricity/plot allotment details"
      },
      {
        "name": "Bank passbook for subsidy disbursement"
      }
    ],
    "sources": [
      {
        "url": "https://pmayg.nic.in/",
        "application_url": "https://pmayg.nic.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "pmay-u",
    "name": "Pradhan Mantri Awas Yojana – Urban",
    "description": "Affordable housing assistance in urban areas.",
    "benefits": "Affordable housing assistance in urban areas.",
    "category": {
      "id": "housing",
      "name": "Housing"
    },
    "level": "central",
    "state": null,
    "department": "Housing and Urban Affairs",
    "featured": false,
    "demo": true,
    "application_process": "Apply online at pmaymis.gov.in or your Urban Local Body (ULB) ward office under BLC/AHP/ISS vertical with non-pucca/income proof and Aadhaar KYC.",
    "rules": [
      {
        "field": "residence",
        "operator": "eq",
        "value": "urban"
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 300000
      }
    ],
    "documents": [
      {
        "name": "Household income certificate & non-pucca/ownership status declaration"
      },
      {
        "name": "Identity, residence & electricity/plot allotment details"
      },
      {
        "name": "Bank passbook for subsidy disbursement"
      }
    ],
    "sources": [
      {
        "url": "https://pmay-urban.gov.in/",
        "application_url": "https://pmay-urban.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "sukanya",
    "name": "Sukanya Samriddhi Yojana",
    "description": "A government savings account for a girl child under 10 years.",
    "benefits": "A government savings account for a girl child under 10 years.",
    "category": {
      "id": "women",
      "name": "Women & Child Welfare"
    },
    "level": "central",
    "state": null,
    "department": "Ministry of Finance",
    "featured": false,
    "demo": true,
    "application_process": "Open a Sukanya Samriddhi Account for a girl child below age 10 at any India Post office or authorised bank branch with the girl's birth certificate and parent/guardian KYC + minimum ₹250 initial deposit.",
    "rules": [
      {
        "field": "daughter_under_ten",
        "operator": "eq",
        "value": true
      }
    ],
    "documents": [
      {
        "name": "Age & identity proof of woman/girl applicant and parent/guardian (if minor)"
      },
      {
        "name": "Household income or domicile proof & active single/joint bank passbook"
      },
      {
        "name": "Birth/MCP card or SHG registration details where applicable"
      }
    ],
    "sources": [
      {
        "url": "https://www.indiapost.gov.in/",
        "application_url": "https://www.indiapost.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "mudra",
    "name": "Pradhan Mantri Mudra Yojana",
    "description": "Collateral-free business financing up to ₹20 Lakh for micro-enterprises.",
    "benefits": "Collateral-free business financing up to ₹20 Lakh for micro-enterprises.",
    "category": {
      "id": "business",
      "name": "Entrepreneurship"
    },
    "level": "central",
    "state": null,
    "department": "Department of Financial Services",
    "featured": true,
    "demo": true,
    "application_process": "Prepare a simple micro-enterprise project estimate, apply at udyamimitra.in or a scheduled commercial bank / NBFC branch under Shishu (up to ₹50k), Kishore, or Tarun categories with no collateral.",
    "rules": [
      {
        "field": "occupation",
        "operator": "eq",
        "value": "business"
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      }
    ],
    "documents": [
      {
        "name": "Micro-enterprise business plan / Udyam registration certificate"
      },
      {
        "name": "Applicant KYC (Aadhaar/PAN/Voter ID) & last 6 months bank statement"
      }
    ],
    "sources": [
      {
        "url": "https://www.mudra.org.in/",
        "application_url": "https://www.mudra.org.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "apy",
    "name": "Atal Pension Yojana",
    "description": "A contributory guaranteed pension programme for working & unorganised sector citizens aged 18–40.",
    "benefits": "A contributory guaranteed pension programme for working & unorganised sector citizens aged 18–40.",
    "category": {
      "id": "finance",
      "name": "Financial Inclusion"
    },
    "level": "central",
    "state": null,
    "department": "Pension Fund Regulatory and Development Authority",
    "featured": false,
    "demo": true,
    "application_process": "Visit your bank branch, Business Correspondent (Bank Mitra), or Post Office with Aadhaar/KYC and nominee details to activate micro-insurance or savings enrolment.",
    "rules": [
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      },
      {
        "field": "age",
        "operator": "lte",
        "value": 40
      },
      {
        "field": "occupation",
        "operator": "in",
        "value": [
          "worker",
          "farmer",
          "business",
          "homemaker",
          "other"
        ]
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 500000
      }
    ],
    "documents": [
      {
        "name": "KYC identity & current residential address proof"
      },
      {
        "name": "Active bank / Post Office account details & nominee declaration"
      },
      {
        "name": "Passport-size photograph & mobile number for SMS alerts"
      }
    ],
    "sources": [
      {
        "url": "https://www.pfrda.org.in/",
        "application_url": "https://www.pfrda.org.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "csss",
    "name": "PM-USP Central Sector Scholarship for College and University Students",
    "description": "Higher education merit scholarship through the National Scholarship Portal.",
    "benefits": "Higher education merit scholarship through the National Scholarship Portal.",
    "category": {
      "id": "education",
      "name": "Education & Scholarships"
    },
    "level": "central",
    "state": null,
    "department": "Higher Education",
    "featured": true,
    "demo": true,
    "application_process": "Register on scholarships.gov.in (NSP OTR), verify Class 12 board top-20 percentile merit & college admission details, upload annual family income certificate, and await institute + state nodal verification.",
    "rules": [
      {
        "field": "age",
        "operator": "gte",
        "value": 17
      },
      {
        "field": "age",
        "operator": "lte",
        "value": 25
      },
      {
        "field": "student",
        "operator": "eq",
        "value": true
      },
      {
        "field": "education",
        "operator": "in",
        "value": [
          "higher_secondary",
          "undergraduate"
        ]
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 450000
      }
    ],
    "documents": [
      {
        "name": "Class 12 / higher secondary board marksheet (top 20 percentile / 80%+)"
      },
      {
        "name": "College admission receipt & online institution verification on NSP"
      },
      {
        "name": "Annual household income certificate & bank passbook"
      }
    ],
    "sources": [
      {
        "url": "https://scholarships.gov.in/",
        "application_url": "https://scholarships.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "nmmss",
    "name": "National Means-cum-Merit Scholarship Scheme",
    "description": "Scholarship support for continuing school education.",
    "benefits": "Scholarship support for continuing school education.",
    "category": {
      "id": "education",
      "name": "Education & Scholarships"
    },
    "level": "central",
    "state": null,
    "department": "School Education and Literacy",
    "featured": false,
    "demo": true,
    "application_process": "Complete One-Time Registration (OTR) on the official scholarship portal, submit academic marksheets and income certificates, and get digital verification from your current institution.",
    "rules": [
      {
        "field": "student",
        "operator": "eq",
        "value": true
      },
      {
        "field": "education",
        "operator": "eq",
        "value": "secondary"
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 350000
      }
    ],
    "documents": [
      {
        "name": "Previous qualifying examination marksheet & institutional bonafide certificate"
      },
      {
        "name": "Annual family income certificate issued by competent authority"
      },
      {
        "name": "Student bank account details & valid government identity proof"
      }
    ],
    "sources": [
      {
        "url": "https://scholarships.gov.in/",
        "application_url": "https://scholarships.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "post-matric-sc",
    "name": "Post-Matric Scholarship for Scheduled Caste Students",
    "description": "Education assistance for eligible Scheduled Caste students in post-matric study.",
    "benefits": "Education assistance for eligible Scheduled Caste students in post-matric study.",
    "category": {
      "id": "education",
      "name": "Education & Scholarships"
    },
    "level": "central",
    "state": null,
    "department": "Social Justice and Empowerment",
    "featured": false,
    "demo": true,
    "application_process": "Complete One-Time Registration (OTR) on the official scholarship portal, submit academic marksheets and income certificates, and get digital verification from your current institution.",
    "rules": [
      {
        "field": "student",
        "operator": "eq",
        "value": true
      },
      {
        "field": "social_category",
        "operator": "eq",
        "value": "sc"
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 250000
      }
    ],
    "documents": [
      {
        "name": "Previous qualifying examination marksheet & institutional bonafide certificate"
      },
      {
        "name": "Annual family income certificate issued by competent authority"
      },
      {
        "name": "Student bank account details & valid government identity proof"
      }
    ],
    "sources": [
      {
        "url": "https://scholarships.gov.in/",
        "application_url": "https://scholarships.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "top-class-pwd",
    "name": "Top Class Education Scholarship for Students with Disabilities",
    "description": "Support for students with disabilities pursuing higher education.",
    "benefits": "Support for students with disabilities pursuing higher education.",
    "category": {
      "id": "education",
      "name": "Education & Scholarships"
    },
    "level": "central",
    "state": null,
    "department": "Empowerment of Persons with Disabilities",
    "featured": false,
    "demo": true,
    "application_process": "Complete One-Time Registration (OTR) on the official scholarship portal, submit academic marksheets and income certificates, and get digital verification from your current institution.",
    "rules": [
      {
        "field": "student",
        "operator": "eq",
        "value": true
      },
      {
        "field": "disability",
        "operator": "eq",
        "value": true
      },
      {
        "field": "education",
        "operator": "in",
        "value": [
          "undergraduate",
          "postgraduate"
        ]
      }
    ],
    "documents": [
      {
        "name": "Previous qualifying examination marksheet & institutional bonafide certificate"
      },
      {
        "name": "Annual family income certificate issued by competent authority"
      },
      {
        "name": "Student bank account details & valid government identity proof"
      }
    ],
    "sources": [
      {
        "url": "https://scholarships.gov.in/",
        "application_url": "https://scholarships.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "namo-shetkari",
    "name": "Namo Shetkari Mahasanman Nidhi",
    "description": "State income support of ₹6,000/year for farming households in Maharashtra.",
    "benefits": "State income support of ₹6,000/year for farming households in Maharashtra.",
    "category": {
      "id": "agriculture",
      "name": "Agriculture"
    },
    "level": "state",
    "state": "Maharashtra",
    "department": "Government of Maharashtra",
    "featured": false,
    "demo": true,
    "application_process": "Register on the official agriculture portal or nearest Krishi/CSC centre with land records (RoR/Khata) and Aadhaar-seeded bank passbook for DBT verification.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "Maharashtra"
      },
      {
        "field": "farmer",
        "operator": "eq",
        "value": true
      }
    ],
    "documents": [
      {
        "name": "Land ownership or cultivation record (RoR / Khata / 7-12 extract)"
      },
      {
        "name": "Bank passbook linked with mobile number for Direct Benefit Transfer"
      },
      {
        "name": "Government identity & domicile proof (Aadhaar / Voter ID)"
      }
    ],
    "sources": [
      {
        "url": "https://www.maharashtra.gov.in/",
        "application_url": "https://www.maharashtra.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "pmfby",
    "name": "Pradhan Mantri Fasal Bima Yojana",
    "description": "Subsidized crop insurance against covered natural crop losses.",
    "benefits": "Subsidized crop insurance against covered natural crop losses.",
    "category": {
      "id": "agriculture",
      "name": "Agriculture"
    },
    "level": "central",
    "state": null,
    "department": "Agriculture & Farmers Welfare",
    "featured": false,
    "demo": true,
    "application_process": "Enrol before seasonal Kharif/Rabi cut-off dates via pmfby.gov.in, your bank branch (for KCC crop loan holders), or a CSC with land/tenancy records and sowing certificate.",
    "rules": [
      {
        "field": "farmer",
        "operator": "eq",
        "value": true
      },
      {
        "field": "residence",
        "operator": "eq",
        "value": "rural"
      }
    ],
    "documents": [
      {
        "name": "Land ownership (RoR/Khata) or valid tenant/sharecropper cultivation agreement"
      },
      {
        "name": "Sowing certificate, Aadhaar & bank passbook for crop insurance enrolment"
      }
    ],
    "sources": [
      {
        "url": "https://pmfby.gov.in/",
        "application_url": "https://pmfby.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "kcc",
    "name": "Kisan Credit Card",
    "description": "Short-term farm & working-capital credit at subsidized interest.",
    "benefits": "Short-term farm & working-capital credit at subsidized interest.",
    "category": {
      "id": "agriculture",
      "name": "Agriculture"
    },
    "level": "central",
    "state": null,
    "department": "Department of Financial Services",
    "featured": false,
    "demo": true,
    "application_process": "Apply via your cooperative/commercial/rural bank branch or CSC with landholding record and crop plan for subsidized Kisan Credit Card working-capital limit.",
    "rules": [
      {
        "field": "farmer",
        "operator": "eq",
        "value": true
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      }
    ],
    "documents": [
      {
        "name": "Cultivable land record (Khata/7-12/RoR) & crop sowing area details"
      },
      {
        "name": "Farmer KYC identity & bank passbook at cooperative/regional rural/commercial bank"
      }
    ],
    "sources": [
      {
        "url": "https://financialservices.gov.in/",
        "application_url": "https://financialservices.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "pmkmy",
    "name": "Pradhan Mantri Kisan Maan-Dhan Yojana",
    "description": "A contributory old-age pension programme for small and marginal farmers.",
    "benefits": "A contributory old-age pension programme for small and marginal farmers.",
    "category": {
      "id": "agriculture",
      "name": "Agriculture"
    },
    "level": "central",
    "state": null,
    "department": "Agriculture & Farmers Welfare",
    "featured": false,
    "demo": true,
    "application_process": "Register on the official agriculture portal or nearest Krishi/CSC centre with land records (RoR/Khata) and Aadhaar-seeded bank passbook for DBT verification.",
    "rules": [
      {
        "field": "farmer",
        "operator": "eq",
        "value": true
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      },
      {
        "field": "age",
        "operator": "lte",
        "value": 40
      },
      {
        "field": "landholding",
        "operator": "gte",
        "value": 0.01
      },
      {
        "field": "landholding",
        "operator": "lte",
        "value": 2
      }
    ],
    "documents": [
      {
        "name": "Land ownership or cultivation record (RoR / Khata / 7-12 extract)"
      },
      {
        "name": "Bank passbook linked with mobile number for Direct Benefit Transfer"
      },
      {
        "name": "Government identity & domicile proof (Aadhaar / Voter ID)"
      }
    ],
    "sources": [
      {
        "url": "https://eshram.gov.in/Schemes",
        "application_url": "https://eshram.gov.in/Schemes",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "pmmvy",
    "name": "Pradhan Mantri Matru Vandana Yojana",
    "description": "Direct cash maternity benefit for pregnant and lactating women.",
    "benefits": "Direct cash maternity benefit for pregnant and lactating women.",
    "category": {
      "id": "women",
      "name": "Women & Child Welfare"
    },
    "level": "central",
    "state": null,
    "department": "Women and Child Development",
    "featured": false,
    "demo": true,
    "application_process": "Apply through the state women & child welfare portal or nearest Anganwadi / Gram Panchayat office with age, residence, and Aadhaar-seeded single bank account details.",
    "rules": [
      {
        "field": "gender",
        "operator": "eq",
        "value": "female"
      },
      {
        "field": "pregnancy_or_recent_birth",
        "operator": "eq",
        "value": true
      }
    ],
    "documents": [
      {
        "name": "Age & identity proof of woman/girl applicant and parent/guardian (if minor)"
      },
      {
        "name": "Household income or domicile proof & active single/joint bank passbook"
      },
      {
        "name": "Birth/MCP card or SHG registration details where applicable"
      }
    ],
    "sources": [
      {
        "url": "https://pmmvy.wcd.gov.in/",
        "application_url": "https://pmmvy.wcd.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "jsy",
    "name": "Janani Suraksha Yojana",
    "description": "Safe motherhood cash support encouraging institutional delivery.",
    "benefits": "Safe motherhood cash support encouraging institutional delivery.",
    "category": {
      "id": "health",
      "name": "Healthcare"
    },
    "level": "central",
    "state": null,
    "department": "National Health Mission",
    "featured": false,
    "demo": true,
    "application_process": "Verify household eligibility on the official health portal using Ration/SECC ID, and present valid photo ID at an empanelled hospital helpdesk for cashless or reimbursement coverage.",
    "rules": [
      {
        "field": "gender",
        "operator": "eq",
        "value": "female"
      },
      {
        "field": "pregnancy_or_recent_birth",
        "operator": "eq",
        "value": true
      }
    ],
    "documents": [
      {
        "name": "Household ration / SECC beneficiary family record or BPL card"
      },
      {
        "name": "Government identity proof for eligible family members"
      },
      {
        "name": "Active mobile number & bank account for cashless/reimbursement records"
      }
    ],
    "sources": [
      {
        "url": "https://nhm.gov.in/",
        "application_url": "https://nhm.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "kanyashree",
    "name": "Kanyashree Prakalpa",
    "description": "Education-linked assistance that promotes higher study and delays early marriage.",
    "benefits": "Education-linked assistance that promotes higher study and delays early marriage.",
    "category": {
      "id": "women",
      "name": "Women & Child Welfare"
    },
    "level": "state",
    "state": "West Bengal",
    "department": "Government of West Bengal",
    "featured": false,
    "demo": true,
    "application_process": "Apply through the state women & child welfare portal or nearest Anganwadi / Gram Panchayat office with age, residence, and Aadhaar-seeded single bank account details.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "West Bengal"
      },
      {
        "field": "gender",
        "operator": "eq",
        "value": "female"
      },
      {
        "field": "student",
        "operator": "eq",
        "value": true
      },
      {
        "field": "marital_status",
        "operator": "eq",
        "value": "single"
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 13
      },
      {
        "field": "age",
        "operator": "lte",
        "value": 19
      }
    ],
    "documents": [
      {
        "name": "Age & identity proof of woman/girl applicant and parent/guardian (if minor)"
      },
      {
        "name": "Household income or domicile proof & active single/joint bank passbook"
      },
      {
        "name": "Birth/MCP card or SHG registration details where applicable"
      }
    ],
    "sources": [
      {
        "url": "https://www.wbkanyashree.gov.in/",
        "application_url": "https://www.wbkanyashree.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "pmkvy",
    "name": "Pradhan Mantri Kaushal Vikas Yojana",
    "description": "Free industry-aligned skills training and certification through approved centres.",
    "benefits": "Free industry-aligned skills training and certification through approved centres.",
    "category": {
      "id": "employment",
      "name": "Employment"
    },
    "level": "central",
    "state": null,
    "department": "Skill Development and Entrepreneurship",
    "featured": false,
    "demo": true,
    "application_process": "Register on the designated skill or employment portal with educational/trade certificates and Aadhaar KYC to enrol in verified training batches or paid placements.",
    "rules": [
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      },
      {
        "field": "age",
        "operator": "lte",
        "value": 45
      },
      {
        "field": "employment",
        "operator": "eq",
        "value": "unemployed"
      }
    ],
    "documents": [
      {
        "name": "Highest educational qualification / marksheet or skill trade certificate"
      },
      {
        "name": "Identity, age & state domicile proof"
      },
      {
        "name": "Active savings bank account for stipend/DBT credit"
      }
    ],
    "sources": [
      {
        "url": "https://www.skillindia.gov.in/",
        "application_url": "https://www.skillindia.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "ncs",
    "name": "National Career Service",
    "description": "Verified job matching, career counselling, and employment services.",
    "benefits": "Verified job matching, career counselling, and employment services.",
    "category": {
      "id": "employment",
      "name": "Employment"
    },
    "level": "central",
    "state": null,
    "department": "Labour and Employment",
    "featured": false,
    "demo": true,
    "application_process": "Register on the designated skill or employment portal with educational/trade certificates and Aadhaar KYC to enrol in verified training batches or paid placements.",
    "rules": [
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      },
      {
        "field": "employment",
        "operator": "eq",
        "value": "unemployed"
      }
    ],
    "documents": [
      {
        "name": "Highest educational qualification / marksheet or skill trade certificate"
      },
      {
        "name": "Identity, age & state domicile proof"
      },
      {
        "name": "Active savings bank account for stipend/DBT credit"
      }
    ],
    "sources": [
      {
        "url": "https://www.ncs.gov.in/",
        "application_url": "https://www.ncs.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "pmegp",
    "name": "Prime Minister Employment Generation Programme",
    "description": "Credit-linked capital subsidy for setting up new micro-enterprises.",
    "benefits": "Credit-linked capital subsidy for setting up new micro-enterprises.",
    "category": {
      "id": "business",
      "name": "Entrepreneurship"
    },
    "level": "central",
    "state": null,
    "department": "Micro, Small and Medium Enterprises",
    "featured": false,
    "demo": true,
    "application_process": "Prepare a basic enterprise plan (or Udyam registration) and submit via the official credit portal or participating public sector bank / CSC centre.",
    "rules": [
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      },
      {
        "field": "occupation",
        "operator": "eq",
        "value": "business"
      }
    ],
    "documents": [
      {
        "name": "Business / Udyam registration or project proposal with cost estimate"
      },
      {
        "name": "Identity, address proof & artisan/trade certificate (if applicable)"
      },
      {
        "name": "Active business or savings bank account statement"
      }
    ],
    "sources": [
      {
        "url": "https://www.kviconline.gov.in/",
        "application_url": "https://www.kviconline.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "pm-vishwakarma",
    "name": "PM Vishwakarma",
    "description": "Toolkit grant, skill training, and concessional loans for traditional artisans.",
    "benefits": "Toolkit grant, skill training, and concessional loans for traditional artisans.",
    "category": {
      "id": "business",
      "name": "Entrepreneurship"
    },
    "level": "central",
    "state": null,
    "department": "Micro, Small and Medium Enterprises",
    "featured": false,
    "demo": true,
    "application_process": "Visit pmvishwakarma.gov.in via a Common Service Centre (CSC) with Aadhaar biometric e-KYC, select one of 18 eligible artisan trades, complete basic skill verification, and access ₹15,000 toolkit voucher plus collateral-free credit.",
    "rules": [
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      },
      {
        "field": "occupation",
        "operator": "eq",
        "value": "worker"
      },
      {
        "field": "employment",
        "operator": "eq",
        "value": "self_employed"
      }
    ],
    "documents": [
      {
        "name": "Aadhaar + mobile verification & traditional artisan trade self-declaration"
      },
      {
        "name": "Active bank passbook & Ration Card for family verification"
      }
    ],
    "sources": [
      {
        "url": "https://pmvishwakarma.gov.in/",
        "application_url": "https://pmvishwakarma.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "svanidhi",
    "name": "PM Street Vendor AtmaNirbhar Nidhi",
    "description": "Collateral-free working-capital microloan for urban street vendors.",
    "benefits": "Collateral-free working-capital microloan for urban street vendors.",
    "category": {
      "id": "business",
      "name": "Entrepreneurship"
    },
    "level": "central",
    "state": null,
    "department": "Housing and Urban Affairs",
    "featured": false,
    "demo": true,
    "application_process": "Apply at pmsvanidhi.mohua.gov.in or an Urban Local Body (ULB) / CSC with mobile OTP and Certificate of Vending (CoV) or ULB recommendation letter for progressive ₹10k–₹50k working-capital tranches.",
    "rules": [
      {
        "field": "residence",
        "operator": "eq",
        "value": "urban"
      },
      {
        "field": "street_vendor",
        "operator": "eq",
        "value": true
      }
    ],
    "documents": [
      {
        "name": "Certificate of Vending (CoV) or Letter of Recommendation from Town Vending Committee / ULB"
      },
      {
        "name": "Aadhaar-linked active mobile & savings bank account"
      }
    ],
    "sources": [
      {
        "url": "https://pmsvanidhi.mohua.gov.in/",
        "application_url": "https://pmsvanidhi.mohua.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "ignoaps",
    "name": "Indira Gandhi National Old Age Pension Scheme",
    "description": "Monthly pension assistance for BPL senior citizens under NSAP.",
    "benefits": "Monthly pension assistance for BPL senior citizens under NSAP.",
    "category": {
      "id": "senior",
      "name": "Senior Citizens"
    },
    "level": "central",
    "state": null,
    "department": "Rural Development",
    "featured": true,
    "demo": true,
    "application_process": "Submit BPL family card, age 60+ proof, and Aadhaar-linked bank/Post Office details to your Gram Panchayat or Municipal Social Welfare officer under NSAP.",
    "rules": [
      {
        "field": "age",
        "operator": "gte",
        "value": 60
      },
      {
        "field": "bpl",
        "operator": "eq",
        "value": true
      }
    ],
    "documents": [
      {
        "name": "Age proof confirming 60+ years & BPL household certificate"
      },
      {
        "name": "Domicile proof & bank/Post Office passbook for NSAP monthly pension DBT"
      }
    ],
    "sources": [
      {
        "url": "https://nsap.nic.in/",
        "application_url": "https://nsap.nic.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "ignwps",
    "name": "Indira Gandhi National Widow Pension Scheme",
    "description": "Monthly pension support for BPL widows aged 40 and above.",
    "benefits": "Monthly pension support for BPL widows aged 40 and above.",
    "category": {
      "id": "women",
      "name": "Women & Child Welfare"
    },
    "level": "central",
    "state": null,
    "department": "Rural Development",
    "featured": false,
    "demo": true,
    "application_process": "Apply through the state women & child welfare portal or nearest Anganwadi / Gram Panchayat office with age, residence, and Aadhaar-seeded single bank account details.",
    "rules": [
      {
        "field": "gender",
        "operator": "eq",
        "value": "female"
      },
      {
        "field": "marital_status",
        "operator": "eq",
        "value": "widowed"
      },
      {
        "field": "bpl",
        "operator": "eq",
        "value": true
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 40
      }
    ],
    "documents": [
      {
        "name": "Age & identity proof of woman/girl applicant and parent/guardian (if minor)"
      },
      {
        "name": "Household income or domicile proof & active single/joint bank passbook"
      },
      {
        "name": "Birth/MCP card or SHG registration details where applicable"
      }
    ],
    "sources": [
      {
        "url": "https://nsap.nic.in/",
        "application_url": "https://nsap.nic.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "igndps",
    "name": "Indira Gandhi National Disability Pension Scheme",
    "description": "Monthly disability pension under NSAP for adults with severe disability.",
    "benefits": "Monthly disability pension under NSAP for adults with severe disability.",
    "category": {
      "id": "disability",
      "name": "Disability Assistance"
    },
    "level": "central",
    "state": null,
    "department": "Rural Development",
    "featured": false,
    "demo": true,
    "application_process": "Upload your UDID card / medical disability certificate and household income proof on the official empowerment portal or district social welfare office.",
    "rules": [
      {
        "field": "disability",
        "operator": "eq",
        "value": true
      },
      {
        "field": "bpl",
        "operator": "eq",
        "value": true
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      }
    ],
    "documents": [
      {
        "name": "UDID Card or medical disability certificate (40%+ impairment)"
      },
      {
        "name": "Annual household income & residence certificate"
      },
      {
        "name": "Government identity proof & bank account details"
      }
    ],
    "sources": [
      {
        "url": "https://nsap.nic.in/",
        "application_url": "https://nsap.nic.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "adip",
    "name": "Assistance to Persons with Disabilities for Purchase / Fitting of Aids and Appliances",
    "description": "Free modern assistive devices through implementing organisations.",
    "benefits": "Free modern assistive devices through implementing organisations.",
    "category": {
      "id": "disability",
      "name": "Disability Assistance"
    },
    "level": "central",
    "state": null,
    "department": "Empowerment of Persons with Disabilities",
    "featured": false,
    "demo": true,
    "application_process": "Upload your UDID card / medical disability certificate and household income proof on the official empowerment portal or district social welfare office.",
    "rules": [
      {
        "field": "disability",
        "operator": "eq",
        "value": true
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 300000
      }
    ],
    "documents": [
      {
        "name": "UDID Card or medical disability certificate (40%+ impairment)"
      },
      {
        "name": "Annual household income & residence certificate"
      },
      {
        "name": "Government identity proof & bank account details"
      }
    ],
    "sources": [
      {
        "url": "https://depwd.gov.in/",
        "application_url": "https://depwd.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "rvy",
    "name": "Rashtriya Vayoshri Yojana",
    "description": "Mobility and assisted-living devices for senior citizens.",
    "benefits": "Mobility and assisted-living devices for senior citizens.",
    "category": {
      "id": "senior",
      "name": "Senior Citizens"
    },
    "level": "central",
    "state": null,
    "department": "Social Justice and Empowerment",
    "featured": false,
    "demo": true,
    "application_process": "Submit age proof (60+/70+/80+) and income/pension declaration at your local Panchayat, Municipality, Bank, or Post Office branch along with KYC.",
    "rules": [
      {
        "field": "age",
        "operator": "gte",
        "value": 60
      },
      {
        "field": "disability",
        "operator": "eq",
        "value": true
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 180000
      }
    ],
    "documents": [
      {
        "name": "Age proof confirming senior citizen threshold (60+ or 80+ years)"
      },
      {
        "name": "Income / BPL / pensioner declaration & address proof"
      },
      {
        "name": "Bank / Post Office savings passbook linked for DBT"
      }
    ],
    "sources": [
      {
        "url": "https://socialjustice.gov.in/",
        "application_url": "https://socialjustice.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "pmjdy",
    "name": "Pradhan Mantri Jan Dhan Yojana",
    "description": "Zero-balance bank account with RuPay card and overdraft facility.",
    "benefits": "Zero-balance bank account with RuPay card and overdraft facility.",
    "category": {
      "id": "finance",
      "name": "Financial Inclusion"
    },
    "level": "central",
    "state": null,
    "department": "Department of Financial Services",
    "featured": false,
    "demo": true,
    "application_process": "Visit any public/private bank branch or Bank Mitra (Business Correspondent) outlet with Aadhaar/OVD and zero initial deposit to open a Jan Dhan BSBD account with free RuPay debit card.",
    "rules": [
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      }
    ],
    "documents": [
      {
        "name": "Officially Valid Document (Aadhaar, Voter ID, Driving Licence, PAN, or MGNREGA Job Card)"
      },
      {
        "name": "Recent passport photograph for zero-balance BSBD account & RuPay card"
      }
    ],
    "sources": [
      {
        "url": "https://pmjdy.gov.in/",
        "application_url": "https://pmjdy.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "pmjjby",
    "name": "Pradhan Mantri Jeevan Jyoti Bima Yojana",
    "description": "Low-cost ₹2 Lakh annual life insurance cover through bank accounts.",
    "benefits": "Low-cost ₹2 Lakh annual life insurance cover through bank accounts.",
    "category": {
      "id": "finance",
      "name": "Financial Inclusion"
    },
    "level": "central",
    "state": null,
    "department": "Department of Financial Services",
    "featured": false,
    "demo": true,
    "application_process": "Visit your bank branch, Business Correspondent (Bank Mitra), or Post Office with Aadhaar/KYC and nominee details to activate micro-insurance or savings enrolment.",
    "rules": [
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      },
      {
        "field": "age",
        "operator": "lte",
        "value": 50
      }
    ],
    "documents": [
      {
        "name": "KYC identity & current residential address proof"
      },
      {
        "name": "Active bank / Post Office account details & nominee declaration"
      },
      {
        "name": "Passport-size photograph & mobile number for SMS alerts"
      }
    ],
    "sources": [
      {
        "url": "https://jansuraksha.gov.in/",
        "application_url": "https://jansuraksha.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "pmsby",
    "name": "Pradhan Mantri Suraksha Bima Yojana",
    "description": "₹2 Lakh accidental death and disability insurance at ₹20/year.",
    "benefits": "₹2 Lakh accidental death and disability insurance at ₹20/year.",
    "category": {
      "id": "finance",
      "name": "Financial Inclusion"
    },
    "level": "central",
    "state": null,
    "department": "Department of Financial Services",
    "featured": false,
    "demo": true,
    "application_process": "Visit your bank branch, Business Correspondent (Bank Mitra), or Post Office with Aadhaar/KYC and nominee details to activate micro-insurance or savings enrolment.",
    "rules": [
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      },
      {
        "field": "age",
        "operator": "lte",
        "value": 70
      }
    ],
    "documents": [
      {
        "name": "KYC identity & current residential address proof"
      },
      {
        "name": "Active bank / Post Office account details & nominee declaration"
      },
      {
        "name": "Passport-size photograph & mobile number for SMS alerts"
      }
    ],
    "sources": [
      {
        "url": "https://jansuraksha.gov.in/",
        "application_url": "https://jansuraksha.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "mahadbt",
    "name": "Maharashtra Government of India Post-Matric Scholarship",
    "description": "Post-matric education support through the Maharashtra MahaDBT portal.",
    "benefits": "Post-matric education support through the Maharashtra MahaDBT portal.",
    "category": {
      "id": "education",
      "name": "Education & Scholarships"
    },
    "level": "state",
    "state": "Maharashtra",
    "department": "Social Justice and Special Assistance, Maharashtra",
    "featured": false,
    "demo": true,
    "application_process": "Complete One-Time Registration (OTR) on the official scholarship portal, submit academic marksheets and income certificates, and get digital verification from your current institution.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "Maharashtra"
      },
      {
        "field": "student",
        "operator": "eq",
        "value": true
      },
      {
        "field": "social_category",
        "operator": "eq",
        "value": "sc"
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 250000
      }
    ],
    "documents": [
      {
        "name": "Previous qualifying examination marksheet & institutional bonafide certificate"
      },
      {
        "name": "Annual family income certificate issued by competent authority"
      },
      {
        "name": "Student bank account details & valid government identity proof"
      }
    ],
    "sources": [
      {
        "url": "https://mahadbt.maharashtra.gov.in/",
        "application_url": "https://mahadbt.maharashtra.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "lakshmir-bhandar",
    "name": "Lakshmir Bhandar",
    "description": "Monthly direct social assistance for women household heads in West Bengal.",
    "benefits": "Monthly direct social assistance for women household heads in West Bengal.",
    "category": {
      "id": "women",
      "name": "Women & Child Welfare"
    },
    "level": "state",
    "state": "West Bengal",
    "department": "Government of West Bengal",
    "featured": false,
    "demo": true,
    "application_process": "Apply through the state women & child welfare portal or nearest Anganwadi / Gram Panchayat office with age, residence, and Aadhaar-seeded single bank account details.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "West Bengal"
      },
      {
        "field": "gender",
        "operator": "eq",
        "value": "female"
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 25
      },
      {
        "field": "age",
        "operator": "lte",
        "value": 60
      }
    ],
    "documents": [
      {
        "name": "Age & identity proof of woman/girl applicant and parent/guardian (if minor)"
      },
      {
        "name": "Household income or domicile proof & active single/joint bank passbook"
      },
      {
        "name": "Birth/MCP card or SHG registration details where applicable"
      }
    ],
    "sources": [
      {
        "url": "https://socialsecurity.wb.gov.in/",
        "application_url": "https://socialsecurity.wb.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "ssp-karnataka",
    "name": "Karnataka Post-Matric Scholarship",
    "description": "State financial assistance for post-matric education via SSP portal.",
    "benefits": "State financial assistance for post-matric education via SSP portal.",
    "category": {
      "id": "education",
      "name": "Education & Scholarships"
    },
    "level": "state",
    "state": "Karnataka",
    "department": "Government of Karnataka",
    "featured": false,
    "demo": true,
    "application_process": "Complete One-Time Registration (OTR) on the official scholarship portal, submit academic marksheets and income certificates, and get digital verification from your current institution.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "Karnataka"
      },
      {
        "field": "student",
        "operator": "eq",
        "value": true
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 250000
      },
      {
        "field": "social_category",
        "operator": "in",
        "value": [
          "sc",
          "st",
          "obc"
        ]
      }
    ],
    "documents": [
      {
        "name": "Previous qualifying examination marksheet & institutional bonafide certificate"
      },
      {
        "name": "Annual family income certificate issued by competent authority"
      },
      {
        "name": "Student bank account details & valid government identity proof"
      }
    ],
    "sources": [
      {
        "url": "https://ssp.postmatric.karnataka.gov.in/",
        "application_url": "https://ssp.postmatric.karnataka.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "pm-vidyalaxmi",
    "name": "PM-Vidyalaxmi Scheme",
    "description": "Collateral-free education loans and 3 percent interest subvention for students in quality institutions up to ₹8 Lakh family income.",
    "benefits": "Collateral-free education loans and 3 percent interest subvention for students in quality institutions up to ₹8 Lakh family income.",
    "category": {
      "id": "education",
      "name": "Education & Scholarships"
    },
    "level": "central",
    "state": null,
    "department": "Department of Higher Education",
    "featured": false,
    "demo": true,
    "application_process": "Obtain admission to a listed Quality Higher Education Institution (QHEI), apply through the unified pmvidyalaxmi.co.in portal across participating banks, and upload family income proof if claiming 3 percent interest subvention.",
    "rules": [
      {
        "field": "student",
        "operator": "eq",
        "value": true
      },
      {
        "field": "education",
        "operator": "in",
        "value": [
          "higher_secondary",
          "diploma",
          "undergraduate",
          "postgraduate"
        ]
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 800000
      }
    ],
    "documents": [
      {
        "name": "Admission letter from QHEI (NAAC/NIRF-listed institution)"
      },
      {
        "name": "Course fee schedule & parental income proof (for interest subvention)"
      },
      {
        "name": "Co-applicant & student KYC + academic marksheets"
      }
    ],
    "sources": [
      {
        "url": "https://pmvidyalaxmi.co.in/",
        "application_url": "https://pmvidyalaxmi.co.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "nats",
    "name": "National Apprenticeship Training Scheme (NATS 2.0)",
    "description": "One-year paid industry apprenticeship with ₹8,000–₹9,000 monthly stipend for diploma and degree students.",
    "benefits": "One-year paid industry apprenticeship with ₹8,000–₹9,000 monthly stipend for diploma and degree students.",
    "category": {
      "id": "employment",
      "name": "Employment"
    },
    "level": "central",
    "state": null,
    "department": "Ministry of Education",
    "featured": false,
    "demo": true,
    "application_process": "Register on nats.education.gov.in as a student after graduation or diploma, complete institutional verification, and apply to posted industrial/public apprenticeship vacancies for monthly DBT stipend.",
    "rules": [
      {
        "field": "age",
        "operator": "gte",
        "value": 16
      },
      {
        "field": "age",
        "operator": "lte",
        "value": 28
      },
      {
        "field": "education",
        "operator": "in",
        "value": [
          "higher_secondary",
          "diploma",
          "undergraduate",
          "postgraduate"
        ]
      }
    ],
    "documents": [
      {
        "name": "Engineering/general degree or diploma provisional certificate / marksheet"
      },
      {
        "name": "Active student registration on NATS portal & bank account"
      },
      {
        "name": "Government identity proof & passport photograph"
      }
    ],
    "sources": [
      {
        "url": "https://nats.education.gov.in/",
        "application_url": "https://nats.education.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "pm-internship",
    "name": "PM Internship Scheme",
    "description": "12-month corporate internship with ₹5,000/month stipend plus ₹6,000 one-time grant for youth aged 21–24.",
    "benefits": "12-month corporate internship with ₹5,000/month stipend plus ₹6,000 one-time grant for youth aged 21–24.",
    "category": {
      "id": "employment",
      "name": "Employment"
    },
    "level": "central",
    "state": null,
    "department": "Ministry of Corporate Affairs",
    "featured": false,
    "demo": true,
    "application_process": "Register on the designated skill or employment portal with educational/trade certificates and Aadhaar KYC to enrol in verified training batches or paid placements.",
    "rules": [
      {
        "field": "age",
        "operator": "gte",
        "value": 21
      },
      {
        "field": "age",
        "operator": "lte",
        "value": 24
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 800000
      }
    ],
    "documents": [
      {
        "name": "Highest educational qualification / marksheet or skill trade certificate"
      },
      {
        "name": "Identity, age & state domicile proof"
      },
      {
        "name": "Active savings bank account for stipend/DBT credit"
      }
    ],
    "sources": [
      {
        "url": "https://pminternship.mca.gov.in/",
        "application_url": "https://pminternship.mca.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "yuva-nidhi",
    "name": "Karnataka Yuva Nidhi Guarantee Scheme",
    "description": "Monthly unemployment allowance (₹3,000 graduates / ₹1,500 diploma) for Karnataka youth.",
    "benefits": "Monthly unemployment allowance (₹3,000 graduates / ₹1,500 diploma) for Karnataka youth.",
    "category": {
      "id": "employment",
      "name": "Employment"
    },
    "level": "state",
    "state": "Karnataka",
    "department": "Government of Karnataka",
    "featured": false,
    "demo": true,
    "application_process": "Register on the designated skill or employment portal with educational/trade certificates and Aadhaar KYC to enrol in verified training batches or paid placements.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "Karnataka"
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      },
      {
        "field": "age",
        "operator": "lte",
        "value": 35
      },
      {
        "field": "employment",
        "operator": "eq",
        "value": "unemployed"
      },
      {
        "field": "education",
        "operator": "in",
        "value": [
          "diploma",
          "undergraduate",
          "postgraduate"
        ]
      }
    ],
    "documents": [
      {
        "name": "Highest educational qualification / marksheet or skill trade certificate"
      },
      {
        "name": "Identity, age & state domicile proof"
      },
      {
        "name": "Active savings bank account for stipend/DBT credit"
      }
    ],
    "sources": [
      {
        "url": "https://sevasindhugs.karnataka.gov.in/",
        "application_url": "https://sevasindhugs.karnataka.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "gruha-lakshmi-ka",
    "name": "Karnataka Gruha Lakshmi Scheme",
    "description": "₹2,000 monthly financial support to women household heads in Karnataka.",
    "benefits": "₹2,000 monthly financial support to women household heads in Karnataka.",
    "category": {
      "id": "women",
      "name": "Women & Child Welfare"
    },
    "level": "state",
    "state": "Karnataka",
    "department": "Government of Karnataka",
    "featured": false,
    "demo": true,
    "application_process": "Apply through the state women & child welfare portal or nearest Anganwadi / Gram Panchayat office with age, residence, and Aadhaar-seeded single bank account details.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "Karnataka"
      },
      {
        "field": "gender",
        "operator": "eq",
        "value": "female"
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      }
    ],
    "documents": [
      {
        "name": "Age & identity proof of woman/girl applicant and parent/guardian (if minor)"
      },
      {
        "name": "Household income or domicile proof & active single/joint bank passbook"
      },
      {
        "name": "Birth/MCP card or SHG registration details where applicable"
      }
    ],
    "sources": [
      {
        "url": "https://sevasindhugs.karnataka.gov.in/",
        "application_url": "https://sevasindhugs.karnataka.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "vidyasiri-ka",
    "name": "Karnataka Vidyasiri Food & Accommodation Assistance",
    "description": "Monthly hostel and meal stipend for post-matric students in Karnataka.",
    "benefits": "Monthly hostel and meal stipend for post-matric students in Karnataka.",
    "category": {
      "id": "education",
      "name": "Education & Scholarships"
    },
    "level": "state",
    "state": "Karnataka",
    "department": "Government of Karnataka",
    "featured": false,
    "demo": true,
    "application_process": "Complete One-Time Registration (OTR) on the official scholarship portal, submit academic marksheets and income certificates, and get digital verification from your current institution.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "Karnataka"
      },
      {
        "field": "student",
        "operator": "eq",
        "value": true
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 250000
      },
      {
        "field": "social_category",
        "operator": "in",
        "value": [
          "sc",
          "st",
          "obc"
        ]
      }
    ],
    "documents": [
      {
        "name": "Previous qualifying examination marksheet & institutional bonafide certificate"
      },
      {
        "name": "Annual family income certificate issued by competent authority"
      },
      {
        "name": "Student bank account details & valid government identity proof"
      }
    ],
    "sources": [
      {
        "url": "https://ssp.postmatric.karnataka.gov.in/",
        "application_url": "https://ssp.postmatric.karnataka.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "aicte-pragati",
    "name": "AICTE Pragati Scholarship for Girl Students",
    "description": "₹50,000/year technical scholarship for female students in diploma or degree engineering.",
    "benefits": "₹50,000/year technical scholarship for female students in diploma or degree engineering.",
    "category": {
      "id": "education",
      "name": "Education & Scholarships"
    },
    "level": "central",
    "state": null,
    "department": "All India Council for Technical Education",
    "featured": false,
    "demo": true,
    "application_process": "Complete One-Time Registration (OTR) on the official scholarship portal, submit academic marksheets and income certificates, and get digital verification from your current institution.",
    "rules": [
      {
        "field": "gender",
        "operator": "eq",
        "value": "female"
      },
      {
        "field": "student",
        "operator": "eq",
        "value": true
      },
      {
        "field": "education",
        "operator": "in",
        "value": [
          "diploma",
          "undergraduate"
        ]
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 800000
      }
    ],
    "documents": [
      {
        "name": "Previous qualifying examination marksheet & institutional bonafide certificate"
      },
      {
        "name": "Annual family income certificate issued by competent authority"
      },
      {
        "name": "Student bank account details & valid government identity proof"
      }
    ],
    "sources": [
      {
        "url": "https://www.aicte-india.org/",
        "application_url": "https://www.aicte-india.org/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "pm-yasasvi",
    "name": "PM-YASASVI Post-Matric Scholarship (OBC/EBC/DNT)",
    "description": "Central tuition and maintenance scholarship for OBC and EWS/EBC students.",
    "benefits": "Central tuition and maintenance scholarship for OBC and EWS/EBC students.",
    "category": {
      "id": "education",
      "name": "Education & Scholarships"
    },
    "level": "central",
    "state": null,
    "department": "Social Justice and Empowerment",
    "featured": false,
    "demo": true,
    "application_process": "Complete One-Time Registration (OTR) on the official scholarship portal, submit academic marksheets and income certificates, and get digital verification from your current institution.",
    "rules": [
      {
        "field": "student",
        "operator": "eq",
        "value": true
      },
      {
        "field": "social_category",
        "operator": "in",
        "value": [
          "obc",
          "ews"
        ]
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 250000
      }
    ],
    "documents": [
      {
        "name": "Previous qualifying examination marksheet & institutional bonafide certificate"
      },
      {
        "name": "Annual family income certificate issued by competent authority"
      },
      {
        "name": "Student bank account details & valid government identity proof"
      }
    ],
    "sources": [
      {
        "url": "https://scholarships.gov.in/",
        "application_url": "https://scholarships.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "nsp-minority",
    "name": "Post-Matric Scholarship for Minority Students",
    "description": "Central scholarship covering admission and maintenance fees for notified minority students.",
    "benefits": "Central scholarship covering admission and maintenance fees for notified minority students.",
    "category": {
      "id": "education",
      "name": "Education & Scholarships"
    },
    "level": "central",
    "state": null,
    "department": "Ministry of Minority Affairs",
    "featured": false,
    "demo": true,
    "application_process": "Complete One-Time Registration (OTR) on the official scholarship portal, submit academic marksheets and income certificates, and get digital verification from your current institution.",
    "rules": [
      {
        "field": "student",
        "operator": "eq",
        "value": true
      },
      {
        "field": "minority",
        "operator": "eq",
        "value": true
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 200000
      }
    ],
    "documents": [
      {
        "name": "Previous qualifying examination marksheet & institutional bonafide certificate"
      },
      {
        "name": "Annual family income certificate issued by competent authority"
      },
      {
        "name": "Student bank account details & valid government identity proof"
      }
    ],
    "sources": [
      {
        "url": "https://scholarships.gov.in/",
        "application_url": "https://scholarships.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "standup-india",
    "name": "Stand-Up India Enterprise Loan Scheme",
    "description": "Bank loans from ₹10 Lakh to ₹1 Crore for women entrepreneurs launching new enterprises.",
    "benefits": "Bank loans from ₹10 Lakh to ₹1 Crore for women entrepreneurs launching new enterprises.",
    "category": {
      "id": "business",
      "name": "Entrepreneurship"
    },
    "level": "central",
    "state": null,
    "department": "Department of Financial Services",
    "featured": false,
    "demo": true,
    "application_process": "Prepare a basic enterprise plan (or Udyam registration) and submit via the official credit portal or participating public sector bank / CSC centre.",
    "rules": [
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      },
      {
        "field": "occupation",
        "operator": "eq",
        "value": "business"
      },
      {
        "field": "gender",
        "operator": "eq",
        "value": "female"
      }
    ],
    "documents": [
      {
        "name": "Business / Udyam registration or project proposal with cost estimate"
      },
      {
        "name": "Identity, address proof & artisan/trade certificate (if applicable)"
      },
      {
        "name": "Active business or savings bank account statement"
      }
    ],
    "sources": [
      {
        "url": "https://www.standupmitra.in/",
        "application_url": "https://www.standupmitra.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "lakhpati-didi",
    "name": "Lakhpati Didi (DAY-NRLM SHG Initiative)",
    "description": "Skill training and collateral-free SHG enterprise finance enabling rural women to earn ₹1 Lakh+/year.",
    "benefits": "Skill training and collateral-free SHG enterprise finance enabling rural women to earn ₹1 Lakh+/year.",
    "category": {
      "id": "women",
      "name": "Women & Child Welfare"
    },
    "level": "central",
    "state": null,
    "department": "Ministry of Rural Development",
    "featured": false,
    "demo": true,
    "application_process": "Apply through the state women & child welfare portal or nearest Anganwadi / Gram Panchayat office with age, residence, and Aadhaar-seeded single bank account details.",
    "rules": [
      {
        "field": "gender",
        "operator": "eq",
        "value": "female"
      },
      {
        "field": "residence",
        "operator": "eq",
        "value": "rural"
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      }
    ],
    "documents": [
      {
        "name": "Age & identity proof of woman/girl applicant and parent/guardian (if minor)"
      },
      {
        "name": "Household income or domicile proof & active single/joint bank passbook"
      },
      {
        "name": "Birth/MCP card or SHG registration details where applicable"
      }
    ],
    "sources": [
      {
        "url": "https://aajeevika.gov.in/",
        "application_url": "https://aajeevika.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "ladki-bahin",
    "name": "Mukhyamantri Majhi Ladki Bahin Yojana",
    "description": "₹1,500 monthly financial support for eligible women aged 21–65 in Maharashtra.",
    "benefits": "₹1,500 monthly financial support for eligible women aged 21–65 in Maharashtra.",
    "category": {
      "id": "women",
      "name": "Women & Child Welfare"
    },
    "level": "state",
    "state": "Maharashtra",
    "department": "Government of Maharashtra",
    "featured": false,
    "demo": true,
    "application_process": "Apply via Narishakti Doot app or ladakibahin.maharashtra.gov.in with domicile proof, <= ₹2.5 Lakh income verification, and single Aadhaar-seeded bank passbook.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "Maharashtra"
      },
      {
        "field": "gender",
        "operator": "eq",
        "value": "female"
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 21
      },
      {
        "field": "age",
        "operator": "lte",
        "value": 65
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 250000
      }
    ],
    "documents": [
      {
        "name": "Maharashtra domicile certificate / ration card (15+ years residence) & age proof (21–65)"
      },
      {
        "name": "Family income certificate (<= ₹2.5 Lakh) & Aadhaar-linked bank passbook"
      }
    ],
    "sources": [
      {
        "url": "https://ladakibahin.maharashtra.gov.in/",
        "application_url": "https://ladakibahin.maharashtra.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "annadata-sukhibhava",
    "name": "Annadata Sukhibhava – PM-KISAN AP",
    "description": "State and central direct investment assistance for farmer families in Andhra Pradesh.",
    "benefits": "State and central direct investment assistance for farmer families in Andhra Pradesh.",
    "category": {
      "id": "agriculture",
      "name": "Agriculture"
    },
    "level": "state",
    "state": "Andhra Pradesh",
    "department": "Government of Andhra Pradesh",
    "featured": false,
    "demo": true,
    "application_process": "Register on the official agriculture portal or nearest Krishi/CSC centre with land records (RoR/Khata) and Aadhaar-seeded bank passbook for DBT verification.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "Andhra Pradesh"
      },
      {
        "field": "farmer",
        "operator": "eq",
        "value": true
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      }
    ],
    "documents": [
      {
        "name": "Land ownership or cultivation record (RoR / Khata / 7-12 extract)"
      },
      {
        "name": "Bank passbook linked with mobile number for Direct Benefit Transfer"
      },
      {
        "name": "Government identity & domicile proof (Aadhaar / Voter ID)"
      }
    ],
    "sources": [
      {
        "url": "https://ap.gov.in/",
        "application_url": "https://ap.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "kalaignar-magalir",
    "name": "Kalaignar Magalir Urimai Thittam",
    "description": "₹1,000 monthly basic income assistance for eligible women heads of households in Tamil Nadu.",
    "benefits": "₹1,000 monthly basic income assistance for eligible women heads of households in Tamil Nadu.",
    "category": {
      "id": "women",
      "name": "Women & Child Welfare"
    },
    "level": "state",
    "state": "Tamil Nadu",
    "department": "Government of Tamil Nadu",
    "featured": false,
    "demo": true,
    "application_process": "Apply through the state women & child welfare portal or nearest Anganwadi / Gram Panchayat office with age, residence, and Aadhaar-seeded single bank account details.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "Tamil Nadu"
      },
      {
        "field": "gender",
        "operator": "eq",
        "value": "female"
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 21
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 250000
      }
    ],
    "documents": [
      {
        "name": "Age & identity proof of woman/girl applicant and parent/guardian (if minor)"
      },
      {
        "name": "Household income or domicile proof & active single/joint bank passbook"
      },
      {
        "name": "Birth/MCP card or SHG registration details where applicable"
      }
    ],
    "sources": [
      {
        "url": "https://www.tn.gov.in/",
        "application_url": "https://www.tn.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "soil-health-card",
    "name": "Soil Health Card & Sustainable Farming Mission",
    "description": "Free soil nutrient testing and fertilizer optimization guidance for farmers.",
    "benefits": "Free soil nutrient testing and fertilizer optimization guidance for farmers.",
    "category": {
      "id": "agriculture",
      "name": "Agriculture"
    },
    "level": "central",
    "state": null,
    "department": "Agriculture & Farmers Welfare",
    "featured": false,
    "demo": true,
    "application_process": "Register on the official agriculture portal or nearest Krishi/CSC centre with land records (RoR/Khata) and Aadhaar-seeded bank passbook for DBT verification.",
    "rules": [
      {
        "field": "farmer",
        "operator": "eq",
        "value": true
      }
    ],
    "documents": [
      {
        "name": "Land ownership or cultivation record (RoR / Khata / 7-12 extract)"
      },
      {
        "name": "Bank passbook linked with mobile number for Direct Benefit Transfer"
      },
      {
        "name": "Government identity & domicile proof (Aadhaar / Voter ID)"
      }
    ],
    "sources": [
      {
        "url": "https://soilhealth.dac.gov.in/",
        "application_url": "https://soilhealth.dac.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "pm-kusum",
    "name": "PM-KUSUM Solar Pump & Feeder Scheme",
    "description": "Up to 60 percent subsidy for standalone solar agricultural water pumps and grid feeders.",
    "benefits": "Up to 60 percent subsidy for standalone solar agricultural water pumps and grid feeders.",
    "category": {
      "id": "agriculture",
      "name": "Agriculture"
    },
    "level": "central",
    "state": null,
    "department": "Ministry of New and Renewable Energy",
    "featured": false,
    "demo": true,
    "application_process": "Register on the official agriculture portal or nearest Krishi/CSC centre with land records (RoR/Khata) and Aadhaar-seeded bank passbook for DBT verification.",
    "rules": [
      {
        "field": "farmer",
        "operator": "eq",
        "value": true
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      }
    ],
    "documents": [
      {
        "name": "Land ownership or cultivation record (RoR / Khata / 7-12 extract)"
      },
      {
        "name": "Bank passbook linked with mobile number for Direct Benefit Transfer"
      },
      {
        "name": "Government identity & domicile proof (Aadhaar / Voter ID)"
      }
    ],
    "sources": [
      {
        "url": "https://pmkusum.mnre.gov.in/",
        "application_url": "https://pmkusum.mnre.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "enam",
    "name": "e-NAM National Agriculture Market",
    "description": "Pan-India digital mandi portal enabling direct online price discovery and payment for farm produce.",
    "benefits": "Pan-India digital mandi portal enabling direct online price discovery and payment for farm produce.",
    "category": {
      "id": "agriculture",
      "name": "Agriculture"
    },
    "level": "central",
    "state": null,
    "department": "Agriculture & Farmers Welfare",
    "featured": false,
    "demo": true,
    "application_process": "Register on the official agriculture portal or nearest Krishi/CSC centre with land records (RoR/Khata) and Aadhaar-seeded bank passbook for DBT verification.",
    "rules": [
      {
        "field": "farmer",
        "operator": "eq",
        "value": true
      }
    ],
    "documents": [
      {
        "name": "Land ownership or cultivation record (RoR / Khata / 7-12 extract)"
      },
      {
        "name": "Bank passbook linked with mobile number for Direct Benefit Transfer"
      },
      {
        "name": "Government identity & domicile proof (Aadhaar / Voter ID)"
      }
    ],
    "sources": [
      {
        "url": "https://www.enam.gov.in/",
        "application_url": "https://www.enam.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "pmmsy",
    "name": "Pradhan Mantri Matsya Sampada Yojana",
    "description": "Subsidy & credit support for inland/marine aquaculture, cold chains, and fish farming enterprises.",
    "benefits": "Subsidy & credit support for inland/marine aquaculture, cold chains, and fish farming enterprises.",
    "category": {
      "id": "business",
      "name": "Entrepreneurship"
    },
    "level": "central",
    "state": null,
    "department": "Department of Fisheries",
    "featured": false,
    "demo": true,
    "application_process": "Prepare a basic enterprise plan (or Udyam registration) and submit via the official credit portal or participating public sector bank / CSC centre.",
    "rules": [
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      },
      {
        "field": "occupation",
        "operator": "in",
        "value": [
          "farmer",
          "business",
          "worker"
        ]
      }
    ],
    "documents": [
      {
        "name": "Business / Udyam registration or project proposal with cost estimate"
      },
      {
        "name": "Identity, address proof & artisan/trade certificate (if applicable)"
      },
      {
        "name": "Active business or savings bank account statement"
      }
    ],
    "sources": [
      {
        "url": "https://pmmsy.dof.gov.in/",
        "application_url": "https://pmmsy.dof.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "ayushman-vaya",
    "name": "Ayushman Vaya Vandana Card (70+)",
    "description": "₹5 Lakh annual free cashless hospital treatment for all senior citizens aged 70+ regardless of income.",
    "benefits": "₹5 Lakh annual free cashless hospital treatment for all senior citizens aged 70+ regardless of income.",
    "category": {
      "id": "health",
      "name": "Healthcare"
    },
    "level": "central",
    "state": null,
    "department": "National Health Authority",
    "featured": false,
    "demo": true,
    "application_process": "Verify household eligibility on the official health portal using Ration/SECC ID, and present valid photo ID at an empanelled hospital helpdesk for cashless or reimbursement coverage.",
    "rules": [
      {
        "field": "age",
        "operator": "gte",
        "value": 70
      }
    ],
    "documents": [
      {
        "name": "Household ration / SECC beneficiary family record or BPL card"
      },
      {
        "name": "Government identity proof for eligible family members"
      },
      {
        "name": "Active mobile number & bank account for cashless/reimbursement records"
      }
    ],
    "sources": [
      {
        "url": "https://beneficiary.nha.gov.in/",
        "application_url": "https://beneficiary.nha.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "jan-aushadhi",
    "name": "Pradhan Mantri Bhartiya Janaushadhi Pariyojana",
    "description": "Quality generic medicines at 50 to 90 percent lower cost across over 10,000 Jan Aushadhi Kendras.",
    "benefits": "Quality generic medicines at 50 to 90 percent lower cost across over 10,000 Jan Aushadhi Kendras.",
    "category": {
      "id": "health",
      "name": "Healthcare"
    },
    "level": "central",
    "state": null,
    "department": "Department of Pharmaceuticals",
    "featured": false,
    "demo": true,
    "application_process": "Verify household eligibility on the official health portal using Ration/SECC ID, and present valid photo ID at an empanelled hospital helpdesk for cashless or reimbursement coverage.",
    "rules": [
      {
        "field": "residence",
        "operator": "in",
        "value": [
          "rural",
          "urban"
        ]
      }
    ],
    "documents": [
      {
        "name": "Household ration / SECC beneficiary family record or BPL card"
      },
      {
        "name": "Government identity proof for eligible family members"
      },
      {
        "name": "Active mobile number & bank account for cashless/reimbursement records"
      }
    ],
    "sources": [
      {
        "url": "https://janaushadhi.gov.in/",
        "application_url": "https://janaushadhi.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "esic-benefit",
    "name": "ESIC Medical & Cash Sickness Cover",
    "description": "Comprehensive medical, maternity, and sickness cash cover for insured salaried employees.",
    "benefits": "Comprehensive medical, maternity, and sickness cash cover for insured salaried employees.",
    "category": {
      "id": "health",
      "name": "Healthcare"
    },
    "level": "central",
    "state": null,
    "department": "Labour and Employment",
    "featured": false,
    "demo": true,
    "application_process": "Verify household eligibility on the official health portal using Ration/SECC ID, and present valid photo ID at an empanelled hospital helpdesk for cashless or reimbursement coverage.",
    "rules": [
      {
        "field": "employment",
        "operator": "eq",
        "value": "employed"
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 252000
      }
    ],
    "documents": [
      {
        "name": "Household ration / SECC beneficiary family record or BPL card"
      },
      {
        "name": "Government identity proof for eligible family members"
      },
      {
        "name": "Active mobile number & bank account for cashless/reimbursement records"
      }
    ],
    "sources": [
      {
        "url": "https://www.esic.gov.in/",
        "application_url": "https://www.esic.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "scss",
    "name": "Senior Citizens Savings Scheme (SCSS)",
    "description": "Government-backed quarterly interest retirement savings scheme for citizens aged 60+.",
    "benefits": "Government-backed quarterly interest retirement savings scheme for citizens aged 60+.",
    "category": {
      "id": "senior",
      "name": "Senior Citizens"
    },
    "level": "central",
    "state": null,
    "department": "Ministry of Finance",
    "featured": false,
    "demo": true,
    "application_process": "Submit age proof (60+/70+/80+) and income/pension declaration at your local Panchayat, Municipality, Bank, or Post Office branch along with KYC.",
    "rules": [
      {
        "field": "age",
        "operator": "gte",
        "value": 60
      }
    ],
    "documents": [
      {
        "name": "Age proof confirming senior citizen threshold (60+ or 80+ years)"
      },
      {
        "name": "Income / BPL / pensioner declaration & address proof"
      },
      {
        "name": "Bank / Post Office savings passbook linked for DBT"
      }
    ],
    "sources": [
      {
        "url": "https://www.indiapost.gov.in/",
        "application_url": "https://www.indiapost.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "avyay",
    "name": "Atal Vayo Abhyuday Yojana (AVYAY)",
    "description": "Integrated eldercare homes, helpline (14567), and preventive healthcare for senior citizens.",
    "benefits": "Integrated eldercare homes, helpline (14567), and preventive healthcare for senior citizens.",
    "category": {
      "id": "senior",
      "name": "Senior Citizens"
    },
    "level": "central",
    "state": null,
    "department": "Social Justice and Empowerment",
    "featured": false,
    "demo": true,
    "application_process": "Submit age proof (60+/70+/80+) and income/pension declaration at your local Panchayat, Municipality, Bank, or Post Office branch along with KYC.",
    "rules": [
      {
        "field": "age",
        "operator": "gte",
        "value": 60
      }
    ],
    "documents": [
      {
        "name": "Age proof confirming senior citizen threshold (60+ or 80+ years)"
      },
      {
        "name": "Income / BPL / pensioner declaration & address proof"
      },
      {
        "name": "Bank / Post Office savings passbook linked for DBT"
      }
    ],
    "sources": [
      {
        "url": "https://socialjustice.gov.in/",
        "application_url": "https://socialjustice.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "udid-card",
    "name": "Unique Disability ID (UDID) & Railway/Travel Concessions",
    "description": "Single national disability identity card unlocking central and state welfare concessions.",
    "benefits": "Single national disability identity card unlocking central and state welfare concessions.",
    "category": {
      "id": "disability",
      "name": "Disability Assistance"
    },
    "level": "central",
    "state": null,
    "department": "Empowerment of Persons with Disabilities",
    "featured": false,
    "demo": true,
    "application_process": "Submit online registration at swavlambancard.gov.in with identity proof and medical records, schedule assessment at your district government hospital medical board, and download your digital UDID card.",
    "rules": [
      {
        "field": "disability",
        "operator": "eq",
        "value": true
      }
    ],
    "documents": [
      {
        "name": "Disability assessment certificate from notified Medical Authority"
      },
      {
        "name": "Identity & address proof + recent passport photograph"
      }
    ],
    "sources": [
      {
        "url": "https://www.swavlambancard.gov.in/",
        "application_url": "https://www.swavlambancard.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "nhfdc-loan",
    "name": "Divyangjan Swavalamban Yojana (NDFDC Loan)",
    "description": "Concessional loans for education, assistive technology, and self-employment for persons with disabilities.",
    "benefits": "Concessional loans for education, assistive technology, and self-employment for persons with disabilities.",
    "category": {
      "id": "disability",
      "name": "Disability Assistance"
    },
    "level": "central",
    "state": null,
    "department": "Empowerment of Persons with Disabilities",
    "featured": false,
    "demo": true,
    "application_process": "Upload your UDID card / medical disability certificate and household income proof on the official empowerment portal or district social welfare office.",
    "rules": [
      {
        "field": "disability",
        "operator": "eq",
        "value": true
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      }
    ],
    "documents": [
      {
        "name": "UDID Card or medical disability certificate (40%+ impairment)"
      },
      {
        "name": "Annual household income & residence certificate"
      },
      {
        "name": "Government identity proof & bank account details"
      }
    ],
    "sources": [
      {
        "url": "https://www.nhfdc.nic.in/",
        "application_url": "https://www.nhfdc.nic.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "pm-surya-ghar",
    "name": "PM Surya Ghar: Muft Bijli Yojana",
    "description": "Up to ₹78,000 rooftop solar subsidy and up to 300 units free electricity per month.",
    "benefits": "Up to ₹78,000 rooftop solar subsidy and up to 300 units free electricity per month.",
    "category": {
      "id": "housing",
      "name": "Housing"
    },
    "level": "central",
    "state": null,
    "department": "Ministry of New and Renewable Energy",
    "featured": false,
    "demo": true,
    "application_process": "Register with your electricity consumer number on pmsuryaghar.gov.in, apply for DISCOM feasibility approval, install rooftop solar through an empanelled vendor, and claim DBT subsidy post net-meter inspection.",
    "rules": [
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      }
    ],
    "documents": [
      {
        "name": "Recent residential electricity bill & consumer number"
      },
      {
        "name": "Rooftop ownership / consent & technical feasibility approval"
      },
      {
        "name": "Bank passbook for rooftop solar subsidy credit"
      }
    ],
    "sources": [
      {
        "url": "https://www.pmsuryaghar.gov.in/",
        "application_url": "https://www.pmsuryaghar.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "kanya-sumangala-up",
    "name": "Mukhyamantri Kanya Sumangala Yojana",
    "description": "Six-stage financial grants up to ₹25,000 for girl child health, schooling, and degree admission in Uttar Pradesh.",
    "benefits": "Six-stage financial grants up to ₹25,000 for girl child health, schooling, and degree admission in Uttar Pradesh.",
    "category": {
      "id": "women",
      "name": "Women & Child Welfare"
    },
    "level": "state",
    "state": "Uttar Pradesh",
    "department": "Government of Uttar Pradesh",
    "featured": false,
    "demo": true,
    "application_process": "Register at mksy.up.gov.in under the relevant stage (birth, immunization, Class 1/6/9 admission, or degree/diploma entry) with UP domicile and <= ₹3 Lakh family income proof.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "Uttar Pradesh"
      },
      {
        "field": "gender",
        "operator": "eq",
        "value": "female"
      },
      {
        "field": "age",
        "operator": "lte",
        "value": 25
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 300000
      }
    ],
    "documents": [
      {
        "name": "Birth certificate / school or degree admission proof & Uttar Pradesh domicile"
      },
      {
        "name": "Family income certificate (<= ₹3 Lakh) & girl/mother bank passbook"
      }
    ],
    "sources": [
      {
        "url": "https://mksy.up.gov.in/",
        "application_url": "https://mksy.up.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "student-credit-card-bihar",
    "name": "Bihar Student Credit Card Scheme",
    "description": "Concessional education loan up to ₹4 Lakh at 1 to 4 percent interest for Bihar Class 12 students pursuing higher education.",
    "benefits": "Concessional education loan up to ₹4 Lakh at 1 to 4 percent interest for Bihar Class 12 students pursuing higher education.",
    "category": {
      "id": "education",
      "name": "Education & Scholarships"
    },
    "level": "state",
    "state": "Bihar",
    "department": "Government of Bihar",
    "featured": false,
    "demo": true,
    "application_process": "Complete One-Time Registration (OTR) on the official scholarship portal, submit academic marksheets and income certificates, and get digital verification from your current institution.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "Bihar"
      },
      {
        "field": "student",
        "operator": "eq",
        "value": true
      },
      {
        "field": "education",
        "operator": "in",
        "value": [
          "higher_secondary",
          "diploma",
          "undergraduate"
        ]
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 16
      }
    ],
    "documents": [
      {
        "name": "Previous qualifying examination marksheet & institutional bonafide certificate"
      },
      {
        "name": "Annual family income certificate issued by competent authority"
      },
      {
        "name": "Student bank account details & valid government identity proof"
      }
    ],
    "sources": [
      {
        "url": "https://www.7nishchay-yuvaupmission.bihar.gov.in/",
        "application_url": "https://www.7nishchay-yuvaupmission.bihar.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "chiranjeevi-rajasthan",
    "name": "Mukhyamantri Ayushman Arogya Yojana",
    "description": "Annual cashless hospital cover up to ₹25 Lakh and accident insurance for Rajasthan families.",
    "benefits": "Annual cashless hospital cover up to ₹25 Lakh and accident insurance for Rajasthan families.",
    "category": {
      "id": "health",
      "name": "Healthcare"
    },
    "level": "state",
    "state": "Rajasthan",
    "department": "Government of Rajasthan",
    "featured": false,
    "demo": true,
    "application_process": "Verify household eligibility on the official health portal using Ration/SECC ID, and present valid photo ID at an empanelled hospital helpdesk for cashless or reimbursement coverage.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "Rajasthan"
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 800000
      }
    ],
    "documents": [
      {
        "name": "Household ration / SECC beneficiary family record or BPL card"
      },
      {
        "name": "Government identity proof for eligible family members"
      },
      {
        "name": "Active mobile number & bank account for cashless/reimbursement records"
      }
    ],
    "sources": [
      {
        "url": "https://maa.rajasthan.gov.in/",
        "application_url": "https://maa.rajasthan.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "ladli-behna-mp",
    "name": "Mukhyamantri Ladli Behna Yojana",
    "description": "Monthly financial assistance of ₹1,250 for eligible women aged 21–60 in Madhya Pradesh.",
    "benefits": "Monthly financial assistance of ₹1,250 for eligible women aged 21–60 in Madhya Pradesh.",
    "category": {
      "id": "women",
      "name": "Women & Child Welfare"
    },
    "level": "state",
    "state": "Madhya Pradesh",
    "department": "Government of Madhya Pradesh",
    "featured": false,
    "demo": true,
    "application_process": "Apply through the state women & child welfare portal or nearest Anganwadi / Gram Panchayat office with age, residence, and Aadhaar-seeded single bank account details.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "Madhya Pradesh"
      },
      {
        "field": "gender",
        "operator": "eq",
        "value": "female"
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 21
      },
      {
        "field": "age",
        "operator": "lte",
        "value": 60
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 250000
      }
    ],
    "documents": [
      {
        "name": "Age & identity proof of woman/girl applicant and parent/guardian (if minor)"
      },
      {
        "name": "Household income or domicile proof & active single/joint bank passbook"
      },
      {
        "name": "Birth/MCP card or SHG registration details where applicable"
      }
    ],
    "sources": [
      {
        "url": "https://cmladlibahna.mp.gov.in/",
        "application_url": "https://cmladlibahna.mp.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "namo-lakshmi-gu",
    "name": "Namo Lakshmi Yojana",
    "description": "₹50,000 total scholarship across Classes 9–12 to promote secondary education retention among girls in Gujarat.",
    "benefits": "₹50,000 total scholarship across Classes 9–12 to promote secondary education retention among girls in Gujarat.",
    "category": {
      "id": "education",
      "name": "Education & Scholarships"
    },
    "level": "state",
    "state": "Gujarat",
    "department": "Government of Gujarat",
    "featured": false,
    "demo": true,
    "application_process": "Complete One-Time Registration (OTR) on the official scholarship portal, submit academic marksheets and income certificates, and get digital verification from your current institution.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "Gujarat"
      },
      {
        "field": "gender",
        "operator": "eq",
        "value": "female"
      },
      {
        "field": "student",
        "operator": "eq",
        "value": true
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 13
      },
      {
        "field": "age",
        "operator": "lte",
        "value": 19
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 600000
      }
    ],
    "documents": [
      {
        "name": "Previous qualifying examination marksheet & institutional bonafide certificate"
      },
      {
        "name": "Annual family income certificate issued by competent authority"
      },
      {
        "name": "Student bank account details & valid government identity proof"
      }
    ],
    "sources": [
      {
        "url": "https://www.digitalgujarat.gov.in/",
        "application_url": "https://www.digitalgujarat.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "life-mission-kerala",
    "name": "LIFE Mission Housing Assistance",
    "description": "Financial grant and support for landless and houseless families in Kerala to build a safe pucca home.",
    "benefits": "Financial grant and support for landless and houseless families in Kerala to build a safe pucca home.",
    "category": {
      "id": "housing",
      "name": "Housing"
    },
    "level": "state",
    "state": "Kerala",
    "department": "Government of Kerala",
    "featured": false,
    "demo": true,
    "application_process": "Submit household income and housing status verification through your Gram Panchayat, Municipal Body, or designated housing portal for geo-tagged stage release.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "Kerala"
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 300000
      }
    ],
    "documents": [
      {
        "name": "Household income certificate & non-pucca/ownership status declaration"
      },
      {
        "name": "Identity, residence & electricity/plot allotment details"
      },
      {
        "name": "Bank passbook for subsidy disbursement"
      }
    ],
    "sources": [
      {
        "url": "https://lifemission.kerala.gov.in/",
        "application_url": "https://lifemission.kerala.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "rythu-bharosa-ts",
    "name": "Rythu Bharosa Farmer Investment Support",
    "description": "Seasonal agricultural investment support per acre for landowning farmers in Telangana.",
    "benefits": "Seasonal agricultural investment support per acre for landowning farmers in Telangana.",
    "category": {
      "id": "agriculture",
      "name": "Agriculture"
    },
    "level": "state",
    "state": "Telangana",
    "department": "Government of Telangana",
    "featured": false,
    "demo": true,
    "application_process": "Register on the official agriculture portal or nearest Krishi/CSC centre with land records (RoR/Khata) and Aadhaar-seeded bank passbook for DBT verification.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "Telangana"
      },
      {
        "field": "farmer",
        "operator": "eq",
        "value": true
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      },
      {
        "field": "landholding",
        "operator": "gte",
        "value": 0.01
      }
    ],
    "documents": [
      {
        "name": "Land ownership or cultivation record (RoR / Khata / 7-12 extract)"
      },
      {
        "name": "Bank passbook linked with mobile number for Direct Benefit Transfer"
      },
      {
        "name": "Government identity & domicile proof (Aadhaar / Voter ID)"
      }
    ],
    "sources": [
      {
        "url": "https://www.telangana.gov.in/",
        "application_url": "https://www.telangana.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "cm-kisan-odisha",
    "name": "CM-KISAN Odisha Assistance",
    "description": "Financial assistance of ₹4,000/year in two instalments to small, marginal, and landless farmers in Odisha.",
    "benefits": "Financial assistance of ₹4,000/year in two instalments to small, marginal, and landless farmers in Odisha.",
    "category": {
      "id": "agriculture",
      "name": "Agriculture"
    },
    "level": "state",
    "state": "Odisha",
    "department": "Government of Odisha",
    "featured": false,
    "demo": true,
    "application_process": "Register on the official agriculture portal or nearest Krishi/CSC centre with land records (RoR/Khata) and Aadhaar-seeded bank passbook for DBT verification.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "Odisha"
      },
      {
        "field": "farmer",
        "operator": "eq",
        "value": true
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      }
    ],
    "documents": [
      {
        "name": "Land ownership or cultivation record (RoR / Khata / 7-12 extract)"
      },
      {
        "name": "Bank passbook linked with mobile number for Direct Benefit Transfer"
      },
      {
        "name": "Government identity & domicile proof (Aadhaar / Voter ID)"
      }
    ],
    "sources": [
      {
        "url": "https://cmkisan.odisha.gov.in/",
        "application_url": "https://cmkisan.odisha.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "aashirwad-punjab",
    "name": "Ashirwad Scheme (Shagun Financial Assistance)",
    "description": "Marriage financial assistance of ₹51,000 for daughters of low-income, SC, BC, and widow-headed households in Punjab.",
    "benefits": "Marriage financial assistance of ₹51,000 for daughters of low-income, SC, BC, and widow-headed households in Punjab.",
    "category": {
      "id": "women",
      "name": "Women & Child Welfare"
    },
    "level": "state",
    "state": "Punjab",
    "department": "Government of Punjab",
    "featured": false,
    "demo": true,
    "application_process": "Apply through the state women & child welfare portal or nearest Anganwadi / Gram Panchayat office with age, residence, and Aadhaar-seeded single bank account details.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "Punjab"
      },
      {
        "field": "gender",
        "operator": "eq",
        "value": "female"
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 100000
      }
    ],
    "documents": [
      {
        "name": "Age & identity proof of woman/girl applicant and parent/guardian (if minor)"
      },
      {
        "name": "Household income or domicile proof & active single/joint bank passbook"
      },
      {
        "name": "Birth/MCP card or SHG registration details where applicable"
      }
    ],
    "sources": [
      {
        "url": "https://ashirwad.punjab.gov.in/",
        "application_url": "https://ashirwad.punjab.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "orunodoi-assam",
    "name": "Orunodoi Monthly Household Assistance",
    "description": "Monthly direct benefit transfer of ₹1,250 into the woman head's bank account for low-income families in Assam.",
    "benefits": "Monthly direct benefit transfer of ₹1,250 into the woman head's bank account for low-income families in Assam.",
    "category": {
      "id": "finance",
      "name": "Financial Inclusion"
    },
    "level": "state",
    "state": "Assam",
    "department": "Government of Assam",
    "featured": false,
    "demo": true,
    "application_process": "Visit your bank branch, Business Correspondent (Bank Mitra), or Post Office with Aadhaar/KYC and nominee details to activate micro-insurance or savings enrolment.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "Assam"
      },
      {
        "field": "gender",
        "operator": "eq",
        "value": "female"
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 200000
      }
    ],
    "documents": [
      {
        "name": "KYC identity & current residential address proof"
      },
      {
        "name": "Active bank / Post Office account details & nominee declaration"
      },
      {
        "name": "Passport-size photograph & mobile number for SMS alerts"
      }
    ],
    "sources": [
      {
        "url": "https://assam.gov.in/",
        "application_url": "https://assam.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "maiya-samman-jh",
    "name": "Mukhyamantri Maiya Samman Yojana",
    "description": "Monthly financial assistance of ₹2,500 directly to women aged 18–50 in Jharkhand from non-taxpayer households.",
    "benefits": "Monthly financial assistance of ₹2,500 directly to women aged 18–50 in Jharkhand from non-taxpayer households.",
    "category": {
      "id": "women",
      "name": "Women & Child Welfare"
    },
    "level": "state",
    "state": "Jharkhand",
    "department": "Government of Jharkhand",
    "featured": false,
    "demo": true,
    "application_process": "Apply through the state women & child welfare portal or nearest Anganwadi / Gram Panchayat office with age, residence, and Aadhaar-seeded single bank account details.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "Jharkhand"
      },
      {
        "field": "gender",
        "operator": "eq",
        "value": "female"
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      },
      {
        "field": "age",
        "operator": "lte",
        "value": 50
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 300000
      }
    ],
    "documents": [
      {
        "name": "Age & identity proof of woman/girl applicant and parent/guardian (if minor)"
      },
      {
        "name": "Household income or domicile proof & active single/joint bank passbook"
      },
      {
        "name": "Birth/MCP card or SHG registration details where applicable"
      }
    ],
    "sources": [
      {
        "url": "https://www.jharkhand.gov.in/",
        "application_url": "https://www.jharkhand.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "chirayu-haryana",
    "name": "CHIRAYU Ayushman Haryana",
    "description": "Annual ₹5 Lakh cashless hospital treatment extended to low-income verified families up to ₹3 Lakh income in Haryana.",
    "benefits": "Annual ₹5 Lakh cashless hospital treatment extended to low-income verified families up to ₹3 Lakh income in Haryana.",
    "category": {
      "id": "health",
      "name": "Healthcare"
    },
    "level": "state",
    "state": "Haryana",
    "department": "Government of Haryana",
    "featured": false,
    "demo": true,
    "application_process": "Verify household eligibility on the official health portal using Ration/SECC ID, and present valid photo ID at an empanelled hospital helpdesk for cashless or reimbursement coverage.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "Haryana"
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 300000
      }
    ],
    "documents": [
      {
        "name": "Household ration / SECC beneficiary family record or BPL card"
      },
      {
        "name": "Government identity proof for eligible family members"
      },
      {
        "name": "Active mobile number & bank account for cashless/reimbursement records"
      }
    ],
    "sources": [
      {
        "url": "https://chirayuayushmanharyana.in/",
        "application_url": "https://chirayuayushmanharyana.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "pmksy",
    "name": "Pradhan Mantri Krishi Sinchayee Yojana – Per Drop More Crop",
    "description": "Subsidy support for drip and sprinkler micro-irrigation systems up to 5 hectares of cultivable land.",
    "benefits": "Subsidy support for drip and sprinkler micro-irrigation systems up to 5 hectares of cultivable land.",
    "category": {
      "id": "agriculture",
      "name": "Agriculture"
    },
    "level": "central",
    "state": null,
    "department": "Agriculture & Farmers Welfare",
    "featured": false,
    "demo": true,
    "application_process": "Register on the official agriculture portal or nearest Krishi/CSC centre with land records (RoR/Khata) and Aadhaar-seeded bank passbook for DBT verification.",
    "rules": [
      {
        "field": "farmer",
        "operator": "eq",
        "value": true
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      },
      {
        "field": "landholding",
        "operator": "gte",
        "value": 0.01
      },
      {
        "field": "landholding",
        "operator": "lte",
        "value": 5
      }
    ],
    "documents": [
      {
        "name": "Land ownership or cultivation record (RoR / Khata / 7-12 extract)"
      },
      {
        "name": "Bank passbook linked with mobile number for Direct Benefit Transfer"
      },
      {
        "name": "Government identity & domicile proof (Aadhaar / Voter ID)"
      }
    ],
    "sources": [
      {
        "url": "https://pmksy.gov.in/",
        "application_url": "https://pmksy.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "pkvy",
    "name": "Paramparagat Krishi Vikas Yojana",
    "description": "Cluster-based financial assistance and free PGS-India organic certification for sustainable farming.",
    "benefits": "Cluster-based financial assistance and free PGS-India organic certification for sustainable farming.",
    "category": {
      "id": "agriculture",
      "name": "Agriculture"
    },
    "level": "central",
    "state": null,
    "department": "Agriculture & Farmers Welfare",
    "featured": false,
    "demo": true,
    "application_process": "Register on the official agriculture portal or nearest Krishi/CSC centre with land records (RoR/Khata) and Aadhaar-seeded bank passbook for DBT verification.",
    "rules": [
      {
        "field": "farmer",
        "operator": "eq",
        "value": true
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      }
    ],
    "documents": [
      {
        "name": "Land ownership or cultivation record (RoR / Khata / 7-12 extract)"
      },
      {
        "name": "Bank passbook linked with mobile number for Direct Benefit Transfer"
      },
      {
        "name": "Government identity & domicile proof (Aadhaar / Voter ID)"
      }
    ],
    "sources": [
      {
        "url": "https://pgsindia-ncof.gov.in/",
        "application_url": "https://pgsindia-ncof.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "smam",
    "name": "Sub-Mission on Agricultural Mechanization",
    "description": "Capital subsidy for individual farmers and custom hiring centres to purchase tractors and farm machinery.",
    "benefits": "Capital subsidy for individual farmers and custom hiring centres to purchase tractors and farm machinery.",
    "category": {
      "id": "agriculture",
      "name": "Agriculture"
    },
    "level": "central",
    "state": null,
    "department": "Agriculture & Farmers Welfare",
    "featured": false,
    "demo": true,
    "application_process": "Register on the official agriculture portal or nearest Krishi/CSC centre with land records (RoR/Khata) and Aadhaar-seeded bank passbook for DBT verification.",
    "rules": [
      {
        "field": "farmer",
        "operator": "eq",
        "value": true
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      },
      {
        "field": "landholding",
        "operator": "gte",
        "value": 0.01
      }
    ],
    "documents": [
      {
        "name": "Land ownership or cultivation record (RoR / Khata / 7-12 extract)"
      },
      {
        "name": "Bank passbook linked with mobile number for Direct Benefit Transfer"
      },
      {
        "name": "Government identity & domicile proof (Aadhaar / Voter ID)"
      }
    ],
    "sources": [
      {
        "url": "https://agrimachinery.nic.in/",
        "application_url": "https://agrimachinery.nic.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "pmuy",
    "name": "Pradhan Mantri Ujjwala Yojana 2.0",
    "description": "Deposit-free LPG connection, first refill, and stove support for adult women from BPL and deprived households.",
    "benefits": "Deposit-free LPG connection, first refill, and stove support for adult women from BPL and deprived households.",
    "category": {
      "id": "women",
      "name": "Women & Child Welfare"
    },
    "level": "central",
    "state": null,
    "department": "Petroleum and Natural Gas",
    "featured": false,
    "demo": true,
    "application_process": "Apply online at pmuy.gov.in or at your nearest LPG distributor (Indane, Bharatgas, HP Gas) with e-KYC, BPL/deprived category proof, and a bank passbook to receive a deposit-free LPG connection and first refill.",
    "rules": [
      {
        "field": "gender",
        "operator": "eq",
        "value": "female"
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      },
      {
        "field": "bpl",
        "operator": "eq",
        "value": true
      }
    ],
    "documents": [
      {
        "name": "Adult woman's Aadhaar card & proof of address (household must not hold an active LPG connection)"
      },
      {
        "name": "BPL / SECC-2011 / Antyodaya / PMAY-G / SC-ST household category proof or ration card"
      },
      {
        "name": "Active bank passbook for LPG subsidy DBT transfer"
      }
    ],
    "sources": [
      {
        "url": "https://www.pmuy.gov.in/",
        "application_url": "https://www.pmuy.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "subhadra-odisha",
    "name": "Subhadra Yojana (Odisha)",
    "description": "Direct financial assistance of ₹10,000/year in two instalments for eligible women aged 21–60 in Odisha.",
    "benefits": "Direct financial assistance of ₹10,000/year in two instalments for eligible women aged 21–60 in Odisha.",
    "category": {
      "id": "women",
      "name": "Women & Child Welfare"
    },
    "level": "state",
    "state": "Odisha",
    "department": "Government of Odisha",
    "featured": false,
    "demo": true,
    "application_process": "Submit your e-KYC application on subhadra.odisha.gov.in or nearest Mo Seba Kendra / Anganwadi centre with NPCI-seeded Aadhaar bank account for ₹5,000 half-yearly DBT instalments.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "Odisha"
      },
      {
        "field": "gender",
        "operator": "eq",
        "value": "female"
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 21
      },
      {
        "field": "age",
        "operator": "lte",
        "value": 60
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 250000
      }
    ],
    "documents": [
      {
        "name": "NFSA / SFSS Ration Card or income proof (<= ₹2.5 Lakh) & Odisha residence"
      },
      {
        "name": "Single-holder Aadhaar-enabled (NPCI DBT-seeded) bank account & e-KYC"
      }
    ],
    "sources": [
      {
        "url": "https://subhadra.odisha.gov.in/",
        "application_url": "https://subhadra.odisha.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "mahtari-vandan-cg",
    "name": "Mahtari Vandan Yojana",
    "description": "Monthly direct benefit transfer of ₹1,000 for married, widowed, or separated women aged 21+ in Chhattisgarh.",
    "benefits": "Monthly direct benefit transfer of ₹1,000 for married, widowed, or separated women aged 21+ in Chhattisgarh.",
    "category": {
      "id": "women",
      "name": "Women & Child Welfare"
    },
    "level": "state",
    "state": "Chhattisgarh",
    "department": "Government of Chhattisgarh",
    "featured": false,
    "demo": true,
    "application_process": "Apply through mahtarivandan.cgstate.gov.in or nearest Anganwadi/Ward office in Chhattisgarh with marriage/widowhood proof, Aadhaar, and DBT-linked individual bank account.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "Chhattisgarh"
      },
      {
        "field": "gender",
        "operator": "eq",
        "value": "female"
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 21
      },
      {
        "field": "marital_status",
        "operator": "in",
        "value": [
          "married",
          "widowed",
          "separated"
        ]
      }
    ],
    "documents": [
      {
        "name": "Chhattisgarh domicile proof & marriage/widowhood certificate (age 21+)"
      },
      {
        "name": "Aadhaar-seeded individual bank passbook & non-taxpayer declaration"
      }
    ],
    "sources": [
      {
        "url": "https://mahtarivandan.cgstate.gov.in/",
        "application_url": "https://mahtarivandan.cgstate.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "pudhumai-penn-tn",
    "name": "Pudhumai Penn Higher Education Scheme",
    "description": "₹1,000/month higher education scholarship for girl students from Tamil Nadu schools pursuing degree or diploma courses.",
    "benefits": "₹1,000/month higher education scholarship for girl students from Tamil Nadu schools pursuing degree or diploma courses.",
    "category": {
      "id": "women",
      "name": "Women & Child Welfare"
    },
    "level": "state",
    "state": "Tamil Nadu",
    "department": "Government of Tamil Nadu",
    "featured": false,
    "demo": true,
    "application_process": "Apply through the state women & child welfare portal or nearest Anganwadi / Gram Panchayat office with age, residence, and Aadhaar-seeded single bank account details.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "Tamil Nadu"
      },
      {
        "field": "gender",
        "operator": "eq",
        "value": "female"
      },
      {
        "field": "student",
        "operator": "eq",
        "value": true
      },
      {
        "field": "education",
        "operator": "in",
        "value": [
          "diploma",
          "undergraduate"
        ]
      }
    ],
    "documents": [
      {
        "name": "Age & identity proof of woman/girl applicant and parent/guardian (if minor)"
      },
      {
        "name": "Household income or domicile proof & active single/joint bank passbook"
      },
      {
        "name": "Birth/MCP card or SHG registration details where applicable"
      }
    ],
    "sources": [
      {
        "url": "https://www.tnsocialwelfare.tn.gov.in/",
        "application_url": "https://www.tnsocialwelfare.tn.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "palanhar-rj",
    "name": "Palanhar Yojana",
    "description": "Monthly care and education financial assistance for orphaned or vulnerable children cared for by guardian families in Rajasthan.",
    "benefits": "Monthly care and education financial assistance for orphaned or vulnerable children cared for by guardian families in Rajasthan.",
    "category": {
      "id": "women",
      "name": "Women & Child Welfare"
    },
    "level": "state",
    "state": "Rajasthan",
    "department": "Government of Rajasthan",
    "featured": false,
    "demo": true,
    "application_process": "Apply through the state women & child welfare portal or nearest Anganwadi / Gram Panchayat office with age, residence, and Aadhaar-seeded single bank account details.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "Rajasthan"
      },
      {
        "field": "age",
        "operator": "lte",
        "value": 18
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 120000
      }
    ],
    "documents": [
      {
        "name": "Age & identity proof of woman/girl applicant and parent/guardian (if minor)"
      },
      {
        "name": "Household income or domicile proof & active single/joint bank passbook"
      },
      {
        "name": "Birth/MCP card or SHG registration details where applicable"
      }
    ],
    "sources": [
      {
        "url": "https://sje.rajasthan.gov.in/",
        "application_url": "https://sje.rajasthan.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "mssc",
    "name": "Mahila Samman Savings Certificate",
    "description": "Fixed 7.5 percent per annum quarterly-compounded small savings scheme for women and girls up to ₹2 Lakh deposit.",
    "benefits": "Fixed 7.5 percent per annum quarterly-compounded small savings scheme for women and girls up to ₹2 Lakh deposit.",
    "category": {
      "id": "finance",
      "name": "Financial Inclusion"
    },
    "level": "central",
    "state": null,
    "department": "Ministry of Finance",
    "featured": false,
    "demo": true,
    "application_process": "Visit any India Post office or authorized public/private sector bank branch with KYC documents and form to deposit ₹1,000 to ₹2,00,000 for 2 years at 7.5% p.a. compounded quarterly.",
    "rules": [
      {
        "field": "gender",
        "operator": "eq",
        "value": "female"
      }
    ],
    "documents": [
      {
        "name": "KYC identity & current residential address proof"
      },
      {
        "name": "Active bank / Post Office account details & nominee declaration"
      },
      {
        "name": "Passport-size photograph & mobile number for SMS alerts"
      }
    ],
    "sources": [
      {
        "url": "https://www.indiapost.gov.in/",
        "application_url": "https://www.indiapost.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "nps-citizen",
    "name": "National Pension System (All Citizen Model)",
    "description": "Voluntary retirement pension and tax-saving investment account open to Indian citizens aged 18–70.",
    "benefits": "Voluntary retirement pension and tax-saving investment account open to Indian citizens aged 18–70.",
    "category": {
      "id": "finance",
      "name": "Financial Inclusion"
    },
    "level": "central",
    "state": null,
    "department": "Pension Fund Regulatory and Development Authority",
    "featured": false,
    "demo": true,
    "application_process": "Visit your bank branch, Business Correspondent (Bank Mitra), or Post Office with Aadhaar/KYC and nominee details to activate micro-insurance or savings enrolment.",
    "rules": [
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      },
      {
        "field": "age",
        "operator": "lte",
        "value": 70
      }
    ],
    "documents": [
      {
        "name": "KYC identity & current residential address proof"
      },
      {
        "name": "Active bank / Post Office account details & nominee declaration"
      },
      {
        "name": "Passport-size photograph & mobile number for SMS alerts"
      }
    ],
    "sources": [
      {
        "url": "https://enps.nsdl.com/",
        "application_url": "https://enps.nsdl.com/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "sbm-g",
    "name": "Swachh Bharat Mission (Gramin) – IHHL",
    "description": "₹12,000 financial incentive for rural households without a functional toilet to build an individual household latrine.",
    "benefits": "₹12,000 financial incentive for rural households without a functional toilet to build an individual household latrine.",
    "category": {
      "id": "housing",
      "name": "Housing"
    },
    "level": "central",
    "state": null,
    "department": "Ministry of Jal Shakti",
    "featured": false,
    "demo": true,
    "application_process": "Register at sbm.gov.in (Citizen Registration → IHHL) or through your Gram Panchayat with rural residence and bank details; incentives are released after geo-tagged verification of toilet construction.",
    "rules": [
      {
        "field": "residence",
        "operator": "eq",
        "value": "rural"
      },
      {
        "field": "bpl",
        "operator": "eq",
        "value": true
      }
    ],
    "documents": [
      {
        "name": "Rural household identity proof & non-functional/absent toilet self-declaration"
      },
      {
        "name": "Bank passbook for ₹12,000 IHHL stage incentive transfer"
      }
    ],
    "sources": [
      {
        "url": "https://sbm.gov.in/",
        "application_url": "https://sbm.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "jjm",
    "name": "Jal Jeevan Mission – Har Ghar Jal",
    "description": "Functional household tap water connection delivering potable water to every rural household.",
    "benefits": "Functional household tap water connection delivering potable water to every rural household.",
    "category": {
      "id": "housing",
      "name": "Housing"
    },
    "level": "central",
    "state": null,
    "department": "Ministry of Jal Shakti",
    "featured": false,
    "demo": true,
    "application_process": "Submit household income and housing status verification through your Gram Panchayat, Municipal Body, or designated housing portal for geo-tagged stage release.",
    "rules": [
      {
        "field": "residence",
        "operator": "eq",
        "value": "rural"
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      }
    ],
    "documents": [
      {
        "name": "Household income certificate & non-pucca/ownership status declaration"
      },
      {
        "name": "Identity, residence & electricity/plot allotment details"
      },
      {
        "name": "Bank passbook for subsidy disbursement"
      }
    ],
    "sources": [
      {
        "url": "https://jaljeevanmission.gov.in/",
        "application_url": "https://jaljeevanmission.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "mgnrega",
    "name": "Mahatma Gandhi NREGA (100 Days Employment)",
    "description": "Legal guarantee of at least 100 days of unskilled wage employment per year for adult members of rural households.",
    "benefits": "Legal guarantee of at least 100 days of unskilled wage employment per year for adult members of rural households.",
    "category": {
      "id": "employment",
      "name": "Employment"
    },
    "level": "central",
    "state": null,
    "department": "Ministry of Rural Development",
    "featured": false,
    "demo": true,
    "application_process": "Apply at your local Gram Panchayat for a MGNREGA Job Card with adult household details and bank passbook, then submit a dated demand for unskilled work to receive guaranteed wage employment within 15 days.",
    "rules": [
      {
        "field": "residence",
        "operator": "eq",
        "value": "rural"
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      },
      {
        "field": "occupation",
        "operator": "in",
        "value": [
          "worker",
          "farmer",
          "unemployed",
          "other"
        ]
      }
    ],
    "documents": [
      {
        "name": "Adult rural household residence proof & photograph for Gram Panchayat Job Card application"
      },
      {
        "name": "Aadhaar-linked bank or Post Office passbook for wage DBT"
      }
    ],
    "sources": [
      {
        "url": "https://nrega.nic.in/",
        "application_url": "https://nrega.nic.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "ddu-gky",
    "name": "Deen Dayal Upadhyaya Grameen Kaushalya Yojana",
    "description": "Free residential & non-residential placement-linked skill training for rural youth aged 15–35.",
    "benefits": "Free residential & non-residential placement-linked skill training for rural youth aged 15–35.",
    "category": {
      "id": "employment",
      "name": "Employment"
    },
    "level": "central",
    "state": null,
    "department": "Ministry of Rural Development",
    "featured": false,
    "demo": true,
    "application_process": "Register at kaushalpanjee.nic.in or contact your district rural skill training partner (PIA) with rural residence & age 15–35 proof for free residential training and placement.",
    "rules": [
      {
        "field": "residence",
        "operator": "eq",
        "value": "rural"
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 15
      },
      {
        "field": "age",
        "operator": "lte",
        "value": 35
      },
      {
        "field": "employment",
        "operator": "eq",
        "value": "unemployed"
      }
    ],
    "documents": [
      {
        "name": "Highest educational qualification / marksheet or skill trade certificate"
      },
      {
        "name": "Identity, age & state domicile proof"
      },
      {
        "name": "Active savings bank account for stipend/DBT credit"
      }
    ],
    "sources": [
      {
        "url": "https://ddugky.gov.in/",
        "application_url": "https://ddugky.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "naps",
    "name": "National Apprenticeship Promotion Scheme (NAPS-2)",
    "description": "On-the-job industrial apprenticeship training with partial central government stipend reimbursement.",
    "benefits": "On-the-job industrial apprenticeship training with partial central government stipend reimbursement.",
    "category": {
      "id": "employment",
      "name": "Employment"
    },
    "level": "central",
    "state": null,
    "department": "Skill Development and Entrepreneurship",
    "featured": false,
    "demo": true,
    "application_process": "Create a candidate profile on apprenticeshipindia.gov.in, complete Aadhaar e-KYC, upload academic/ITI marksheets, and apply directly to registered industry apprenticeship openings.",
    "rules": [
      {
        "field": "age",
        "operator": "gte",
        "value": 14
      },
      {
        "field": "age",
        "operator": "lte",
        "value": 35
      },
      {
        "field": "education",
        "operator": "in",
        "value": [
          "secondary",
          "higher_secondary",
          "diploma",
          "undergraduate"
        ]
      }
    ],
    "documents": [
      {
        "name": "Highest educational qualification / marksheet or skill trade certificate"
      },
      {
        "name": "Identity, age & state domicile proof"
      },
      {
        "name": "Active savings bank account for stipend/DBT credit"
      }
    ],
    "sources": [
      {
        "url": "https://www.apprenticeshipindia.gov.in/",
        "application_url": "https://www.apprenticeshipindia.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "pm-daksh",
    "name": "PM-DAKSH Skilling & Upskilling Scheme",
    "description": "Free NSQF-certified skill training with trainee stipend for SC, OBC, EWS, and sanitation worker youth.",
    "benefits": "Free NSQF-certified skill training with trainee stipend for SC, OBC, EWS, and sanitation worker youth.",
    "category": {
      "id": "employment",
      "name": "Employment"
    },
    "level": "central",
    "state": null,
    "department": "Social Justice and Empowerment",
    "featured": false,
    "demo": true,
    "application_process": "Register on the designated skill or employment portal with educational/trade certificates and Aadhaar KYC to enrol in verified training batches or paid placements.",
    "rules": [
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      },
      {
        "field": "age",
        "operator": "lte",
        "value": 45
      },
      {
        "field": "social_category",
        "operator": "in",
        "value": [
          "sc",
          "obc",
          "ews"
        ]
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 300000
      }
    ],
    "documents": [
      {
        "name": "Highest educational qualification / marksheet or skill trade certificate"
      },
      {
        "name": "Identity, age & state domicile proof"
      },
      {
        "name": "Active savings bank account for stipend/DBT credit"
      }
    ],
    "sources": [
      {
        "url": "https://pmdaksh.dosje.gov.in/",
        "application_url": "https://pmdaksh.dosje.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "pmfme",
    "name": "PM Formalisation of Micro Food Processing Enterprises",
    "description": "35 percent credit-linked capital subsidy and SHG seed capital for micro food processing entrepreneurs.",
    "benefits": "35 percent credit-linked capital subsidy and SHG seed capital for micro food processing entrepreneurs.",
    "category": {
      "id": "business",
      "name": "Entrepreneurship"
    },
    "level": "central",
    "state": null,
    "department": "Food Processing Industries",
    "featured": false,
    "demo": true,
    "application_process": "Submit an individual micro food enterprise or SHG upgradation proposal on pmfme.mofpi.gov.in for District Resource Person (DRP) handholding and 35% credit-linked capital subsidy.",
    "rules": [
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      },
      {
        "field": "occupation",
        "operator": "in",
        "value": [
          "business",
          "farmer"
        ]
      }
    ],
    "documents": [
      {
        "name": "Business / Udyam registration or project proposal with cost estimate"
      },
      {
        "name": "Identity, address proof & artisan/trade certificate (if applicable)"
      },
      {
        "name": "Active business or savings bank account statement"
      }
    ],
    "sources": [
      {
        "url": "https://pmfme.mofpi.gov.in/",
        "application_url": "https://pmfme.mofpi.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "cgtmse",
    "name": "Credit Guarantee Scheme for Micro & Small Enterprises",
    "description": "Collateral-free credit guarantee coverage for MSE business loans through member lending institutions.",
    "benefits": "Collateral-free credit guarantee coverage for MSE business loans through member lending institutions.",
    "category": {
      "id": "business",
      "name": "Entrepreneurship"
    },
    "level": "central",
    "state": null,
    "department": "Micro, Small and Medium Enterprises",
    "featured": false,
    "demo": true,
    "application_process": "Prepare a basic enterprise plan (or Udyam registration) and submit via the official credit portal or participating public sector bank / CSC centre.",
    "rules": [
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      },
      {
        "field": "occupation",
        "operator": "eq",
        "value": "business"
      }
    ],
    "documents": [
      {
        "name": "Business / Udyam registration or project proposal with cost estimate"
      },
      {
        "name": "Identity, address proof & artisan/trade certificate (if applicable)"
      },
      {
        "name": "Active business or savings bank account statement"
      }
    ],
    "sources": [
      {
        "url": "https://www.cgtmse.in/",
        "application_url": "https://www.cgtmse.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "post-matric-st",
    "name": "Post-Matric Scholarship for ST Students",
    "description": "Tuition reimbursement and maintenance allowance for Scheduled Tribe students pursuing post-matriculation studies.",
    "benefits": "Tuition reimbursement and maintenance allowance for Scheduled Tribe students pursuing post-matriculation studies.",
    "category": {
      "id": "education",
      "name": "Education & Scholarships"
    },
    "level": "central",
    "state": null,
    "department": "Ministry of Tribal Affairs",
    "featured": false,
    "demo": true,
    "application_process": "Complete One-Time Registration (OTR) on the official scholarship portal, submit academic marksheets and income certificates, and get digital verification from your current institution.",
    "rules": [
      {
        "field": "student",
        "operator": "eq",
        "value": true
      },
      {
        "field": "social_category",
        "operator": "eq",
        "value": "st"
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 250000
      }
    ],
    "documents": [
      {
        "name": "Previous qualifying examination marksheet & institutional bonafide certificate"
      },
      {
        "name": "Annual family income certificate issued by competent authority"
      },
      {
        "name": "Student bank account details & valid government identity proof"
      }
    ],
    "sources": [
      {
        "url": "https://scholarships.gov.in/",
        "application_url": "https://scholarships.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "top-class-st",
    "name": "National Fellowship & Scholarship for ST Higher Education",
    "description": "Full tuition fee, living allowance, and book/laptop grant for ST students in premier institutes.",
    "benefits": "Full tuition fee, living allowance, and book/laptop grant for ST students in premier institutes.",
    "category": {
      "id": "education",
      "name": "Education & Scholarships"
    },
    "level": "central",
    "state": null,
    "department": "Ministry of Tribal Affairs",
    "featured": false,
    "demo": true,
    "application_process": "Complete One-Time Registration (OTR) on the official scholarship portal, submit academic marksheets and income certificates, and get digital verification from your current institution.",
    "rules": [
      {
        "field": "student",
        "operator": "eq",
        "value": true
      },
      {
        "field": "social_category",
        "operator": "eq",
        "value": "st"
      },
      {
        "field": "education",
        "operator": "in",
        "value": [
          "undergraduate",
          "postgraduate"
        ]
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 600000
      }
    ],
    "documents": [
      {
        "name": "Previous qualifying examination marksheet & institutional bonafide certificate"
      },
      {
        "name": "Annual family income certificate issued by competent authority"
      },
      {
        "name": "Student bank account details & valid government identity proof"
      }
    ],
    "sources": [
      {
        "url": "https://scholarships.gov.in/",
        "application_url": "https://scholarships.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "national-overseas",
    "name": "National Overseas Scholarship Scheme",
    "description": "Full tuition, airfare, and living support for SC and marginalized students admitted to Masters or PhD programs abroad.",
    "benefits": "Full tuition, airfare, and living support for SC and marginalized students admitted to Masters or PhD programs abroad.",
    "category": {
      "id": "education",
      "name": "Education & Scholarships"
    },
    "level": "central",
    "state": null,
    "department": "Social Justice and Empowerment",
    "featured": false,
    "demo": true,
    "application_process": "Complete One-Time Registration (OTR) on the official scholarship portal, submit academic marksheets and income certificates, and get digital verification from your current institution.",
    "rules": [
      {
        "field": "student",
        "operator": "eq",
        "value": true
      },
      {
        "field": "social_category",
        "operator": "eq",
        "value": "sc"
      },
      {
        "field": "education",
        "operator": "in",
        "value": [
          "undergraduate",
          "postgraduate"
        ]
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 800000
      }
    ],
    "documents": [
      {
        "name": "Previous qualifying examination marksheet & institutional bonafide certificate"
      },
      {
        "name": "Annual family income certificate issued by competent authority"
      },
      {
        "name": "Student bank account details & valid government identity proof"
      }
    ],
    "sources": [
      {
        "url": "https://nosmsje.gov.in/",
        "application_url": "https://nosmsje.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "pm-poshan",
    "name": "PM-POSHAN School Nutrition Scheme",
    "description": "Daily free hot cooked nutritional meal for children enrolled in Classes 1–8 at government and aided schools.",
    "benefits": "Daily free hot cooked nutritional meal for children enrolled in Classes 1–8 at government and aided schools.",
    "category": {
      "id": "education",
      "name": "Education & Scholarships"
    },
    "level": "central",
    "state": null,
    "department": "School Education and Literacy",
    "featured": false,
    "demo": true,
    "application_process": "Complete One-Time Registration (OTR) on the official scholarship portal, submit academic marksheets and income certificates, and get digital verification from your current institution.",
    "rules": [
      {
        "field": "student",
        "operator": "eq",
        "value": true
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 6
      },
      {
        "field": "age",
        "operator": "lte",
        "value": 14
      }
    ],
    "documents": [
      {
        "name": "Previous qualifying examination marksheet & institutional bonafide certificate"
      },
      {
        "name": "Annual family income certificate issued by competent authority"
      },
      {
        "name": "Student bank account details & valid government identity proof"
      }
    ],
    "sources": [
      {
        "url": "https://pmposhan.education.gov.in/",
        "application_url": "https://pmposhan.education.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "pmsma",
    "name": "Pradhan Mantri Surakshit Matritva Abhiyan",
    "description": "Free comprehensive antenatal checkups by specialists on the 9th of every month for pregnant women.",
    "benefits": "Free comprehensive antenatal checkups by specialists on the 9th of every month for pregnant women.",
    "category": {
      "id": "health",
      "name": "Healthcare"
    },
    "level": "central",
    "state": null,
    "department": "Health and Family Welfare",
    "featured": false,
    "demo": true,
    "application_process": "Verify household eligibility on the official health portal using Ration/SECC ID, and present valid photo ID at an empanelled hospital helpdesk for cashless or reimbursement coverage.",
    "rules": [
      {
        "field": "gender",
        "operator": "eq",
        "value": "female"
      },
      {
        "field": "pregnancy_or_recent_birth",
        "operator": "eq",
        "value": true
      }
    ],
    "documents": [
      {
        "name": "Household ration / SECC beneficiary family record or BPL card"
      },
      {
        "name": "Government identity proof for eligible family members"
      },
      {
        "name": "Active mobile number & bank account for cashless/reimbursement records"
      }
    ],
    "sources": [
      {
        "url": "https://pmsma.mohfw.gov.in/",
        "application_url": "https://pmsma.mohfw.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "karunya-kerala",
    "name": "Karunya Arogya Suraksha Padhathi (KASP)",
    "description": "Annual ₹5 Lakh cashless secondary and tertiary health cover for vulnerable households in Kerala.",
    "benefits": "Annual ₹5 Lakh cashless secondary and tertiary health cover for vulnerable households in Kerala.",
    "category": {
      "id": "health",
      "name": "Healthcare"
    },
    "level": "state",
    "state": "Kerala",
    "department": "Government of Kerala",
    "featured": false,
    "demo": true,
    "application_process": "Verify household eligibility on the official health portal using Ration/SECC ID, and present valid photo ID at an empanelled hospital helpdesk for cashless or reimbursement coverage.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "Kerala"
      },
      {
        "field": "bpl",
        "operator": "eq",
        "value": true
      }
    ],
    "documents": [
      {
        "name": "Household ration / SECC beneficiary family record or BPL card"
      },
      {
        "name": "Government identity proof for eligible family members"
      },
      {
        "name": "Active mobile number & bank account for cashless/reimbursement records"
      }
    ],
    "sources": [
      {
        "url": "https://sha.kerala.gov.in/",
        "application_url": "https://sha.kerala.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "ddrs",
    "name": "Deendayal Disabled Rehabilitation Scheme (DDRS)",
    "description": "Grant-aided rehabilitation, special education, and vocational centres supporting persons with disabilities.",
    "benefits": "Grant-aided rehabilitation, special education, and vocational centres supporting persons with disabilities.",
    "category": {
      "id": "disability",
      "name": "Disability Assistance"
    },
    "level": "central",
    "state": null,
    "department": "Empowerment of Persons with Disabilities",
    "featured": false,
    "demo": true,
    "application_process": "Upload your UDID card / medical disability certificate and household income proof on the official empowerment portal or district social welfare office.",
    "rules": [
      {
        "field": "disability",
        "operator": "eq",
        "value": true
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 300000
      }
    ],
    "documents": [
      {
        "name": "UDID Card or medical disability certificate (40%+ impairment)"
      },
      {
        "name": "Annual household income & residence certificate"
      },
      {
        "name": "Government identity proof & bank account details"
      }
    ],
    "sources": [
      {
        "url": "https://depwd.gov.in/",
        "application_url": "https://depwd.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "niramaya-pwd",
    "name": "Niramaya Health Insurance Scheme (Divyangjan)",
    "description": "Up to ₹1 Lakh comprehensive health insurance cover for persons with autism, cerebral palsy, or multiple disabilities.",
    "benefits": "Up to ₹1 Lakh comprehensive health insurance cover for persons with autism, cerebral palsy, or multiple disabilities.",
    "category": {
      "id": "disability",
      "name": "Disability Assistance"
    },
    "level": "central",
    "state": null,
    "department": "Empowerment of Persons with Disabilities",
    "featured": false,
    "demo": true,
    "application_process": "Upload your UDID card / medical disability certificate and household income proof on the official empowerment portal or district social welfare office.",
    "rules": [
      {
        "field": "disability",
        "operator": "eq",
        "value": true
      }
    ],
    "documents": [
      {
        "name": "UDID Card or medical disability certificate (40%+ impairment)"
      },
      {
        "name": "Annual household income & residence certificate"
      },
      {
        "name": "Government identity proof & bank account details"
      }
    ],
    "sources": [
      {
        "url": "https://thenationaltrust.gov.in/",
        "application_url": "https://thenationaltrust.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "up-old-age-pension",
    "name": "Uttar Pradesh Old Age Pension (वृद्धावस्था पेंशन)",
    "description": "₹1,000 monthly social security pension for BPL senior citizens aged 60+ residing in Uttar Pradesh.",
    "benefits": "₹1,000 monthly social security pension for BPL senior citizens aged 60+ residing in Uttar Pradesh.",
    "category": {
      "id": "senior",
      "name": "Senior Citizens"
    },
    "level": "state",
    "state": "Uttar Pradesh",
    "department": "Government of Uttar Pradesh",
    "featured": false,
    "demo": true,
    "application_process": "Submit age proof (60+/70+/80+) and income/pension declaration at your local Panchayat, Municipality, Bank, or Post Office branch along with KYC.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "Uttar Pradesh"
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 60
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 56460
      }
    ],
    "documents": [
      {
        "name": "Age proof confirming senior citizen threshold (60+ or 80+ years)"
      },
      {
        "name": "Income / BPL / pensioner declaration & address proof"
      },
      {
        "name": "Bank / Post Office savings passbook linked for DBT"
      }
    ],
    "sources": [
      {
        "url": "https://sspy-up.gov.in/",
        "application_url": "https://sspy-up.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "kudumbashree-kerala",
    "name": "Kudumbashree Livelihood & SHG Enterprise Mission",
    "description": "Community-led microcredit, SHG livelihood grants, and enterprise incubation for women in Kerala.",
    "benefits": "Community-led microcredit, SHG livelihood grants, and enterprise incubation for women in Kerala.",
    "category": {
      "id": "business",
      "name": "Entrepreneurship"
    },
    "level": "state",
    "state": "Kerala",
    "department": "Government of Kerala",
    "featured": false,
    "demo": true,
    "application_process": "Prepare a basic enterprise plan (or Udyam registration) and submit via the official credit portal or participating public sector bank / CSC centre.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "Kerala"
      },
      {
        "field": "gender",
        "operator": "eq",
        "value": "female"
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      }
    ],
    "documents": [
      {
        "name": "Business / Udyam registration or project proposal with cost estimate"
      },
      {
        "name": "Identity, address proof & artisan/trade certificate (if applicable)"
      },
      {
        "name": "Active business or savings bank account statement"
      }
    ],
    "sources": [
      {
        "url": "https://www.kudumbashree.org/",
        "application_url": "https://www.kudumbashree.org/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "laadli-laxmi-goa",
    "name": "Laadli Laxmi Scheme (Goa)",
    "description": "One-time ₹1,00,000 financial assistance for resident young women in Goa at age 18 for higher education, enterprise, or marriage.",
    "benefits": "One-time ₹1,00,000 financial assistance for resident young women in Goa at age 18 for higher education, enterprise, or marriage.",
    "category": {
      "id": "women",
      "name": "Women & Child Welfare"
    },
    "level": "state",
    "state": "Goa",
    "department": "Government of Goa",
    "featured": false,
    "demo": true,
    "application_process": "Apply through the state women & child welfare portal or nearest Anganwadi / Gram Panchayat office with age, residence, and Aadhaar-seeded single bank account details.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "Goa"
      },
      {
        "field": "gender",
        "operator": "eq",
        "value": "female"
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 300000
      }
    ],
    "documents": [
      {
        "name": "Age & identity proof of woman/girl applicant and parent/guardian (if minor)"
      },
      {
        "name": "Household income or domicile proof & active single/joint bank passbook"
      },
      {
        "name": "Birth/MCP card or SHG registration details where applicable"
      }
    ],
    "sources": [
      {
        "url": "https://www.goa.gov.in/",
        "application_url": "https://www.goa.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "griha-aadhar-goa",
    "name": "Griha Aadhar Scheme (Goa)",
    "description": "Monthly ₹1,500 financial support for women homemakers from low and middle-income households in Goa.",
    "benefits": "Monthly ₹1,500 financial support for women homemakers from low and middle-income households in Goa.",
    "category": {
      "id": "women",
      "name": "Women & Child Welfare"
    },
    "level": "state",
    "state": "Goa",
    "department": "Government of Goa",
    "featured": false,
    "demo": true,
    "application_process": "Apply through the state women & child welfare portal or nearest Anganwadi / Gram Panchayat office with age, residence, and Aadhaar-seeded single bank account details.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "Goa"
      },
      {
        "field": "gender",
        "operator": "eq",
        "value": "female"
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 300000
      }
    ],
    "documents": [
      {
        "name": "Age & identity proof of woman/girl applicant and parent/guardian (if minor)"
      },
      {
        "name": "Household income or domicile proof & active single/joint bank passbook"
      },
      {
        "name": "Birth/MCP card or SHG registration details where applicable"
      }
    ],
    "sources": [
      {
        "url": "https://www.goa.gov.in/",
        "application_url": "https://www.goa.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "ladli-beti-jk",
    "name": "Ladli Beti Social Security Deposit (J&K)",
    "description": "₹1,000 monthly government recurring deposit for 14 years maturing for girl children born in eligible Jammu & Kashmir households.",
    "benefits": "₹1,000 monthly government recurring deposit for 14 years maturing for girl children born in eligible Jammu & Kashmir households.",
    "category": {
      "id": "women",
      "name": "Women & Child Welfare"
    },
    "level": "state",
    "state": "Jammu and Kashmir",
    "department": "Government of Jammu & Kashmir",
    "featured": false,
    "demo": true,
    "application_process": "Apply through the state women & child welfare portal or nearest Anganwadi / Gram Panchayat office with age, residence, and Aadhaar-seeded single bank account details.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "Jammu and Kashmir"
      },
      {
        "field": "gender",
        "operator": "eq",
        "value": "female"
      },
      {
        "field": "age",
        "operator": "lte",
        "value": 21
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 75000
      }
    ],
    "documents": [
      {
        "name": "Age & identity proof of woman/girl applicant and parent/guardian (if minor)"
      },
      {
        "name": "Household income or domicile proof & active single/joint bank passbook"
      },
      {
        "name": "Birth/MCP card or SHG registration details where applicable"
      }
    ],
    "sources": [
      {
        "url": "https://jk.gov.in/",
        "application_url": "https://jk.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "mumkin-jk",
    "name": "Mumkin Livelihood Generation Scheme (J&K)",
    "description": "Subsidized small commercial vehicle entrepreneurship support for unemployed youth aged 18–35 in Jammu & Kashmir.",
    "benefits": "Subsidized small commercial vehicle entrepreneurship support for unemployed youth aged 18–35 in Jammu & Kashmir.",
    "category": {
      "id": "employment",
      "name": "Employment"
    },
    "level": "state",
    "state": "Jammu and Kashmir",
    "department": "Government of Jammu & Kashmir",
    "featured": false,
    "demo": true,
    "application_process": "Register on the designated skill or employment portal with educational/trade certificates and Aadhaar KYC to enrol in verified training batches or paid placements.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "Jammu and Kashmir"
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      },
      {
        "field": "age",
        "operator": "lte",
        "value": 35
      },
      {
        "field": "employment",
        "operator": "eq",
        "value": "unemployed"
      }
    ],
    "documents": [
      {
        "name": "Highest educational qualification / marksheet or skill trade certificate"
      },
      {
        "name": "Identity, age & state domicile proof"
      },
      {
        "name": "Active savings bank account for stipend/DBT credit"
      }
    ],
    "sources": [
      {
        "url": "https://jk.gov.in/",
        "application_url": "https://jk.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "kamarajar-puducherry",
    "name": "Perunthalaivar Kamarajar Financial Assistance (Puducherry)",
    "description": "Higher and technical education fee and financial assistance for Puducherry students in professional degree courses.",
    "benefits": "Higher and technical education fee and financial assistance for Puducherry students in professional degree courses.",
    "category": {
      "id": "education",
      "name": "Education & Scholarships"
    },
    "level": "state",
    "state": "Puducherry",
    "department": "Government of Puducherry",
    "featured": false,
    "demo": true,
    "application_process": "Complete One-Time Registration (OTR) on the official scholarship portal, submit academic marksheets and income certificates, and get digital verification from your current institution.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "Puducherry"
      },
      {
        "field": "student",
        "operator": "eq",
        "value": true
      },
      {
        "field": "education",
        "operator": "in",
        "value": [
          "undergraduate",
          "postgraduate"
        ]
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 600000
      }
    ],
    "documents": [
      {
        "name": "Previous qualifying examination marksheet & institutional bonafide certificate"
      },
      {
        "name": "Annual family income certificate issued by competent authority"
      },
      {
        "name": "Student bank account details & valid government identity proof"
      }
    ],
    "sources": [
      {
        "url": "https://www.py.gov.in/",
        "application_url": "https://www.py.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "delhi-ladli",
    "name": "Delhi Ladli Scheme (Girl Child Empowerment)",
    "description": "Term-deposit financial maturity grants promoting birth registration, school retention, and education for girls in Delhi.",
    "benefits": "Term-deposit financial maturity grants promoting birth registration, school retention, and education for girls in Delhi.",
    "category": {
      "id": "women",
      "name": "Women & Child Welfare"
    },
    "level": "state",
    "state": "Delhi",
    "department": "Government of NCT Delhi",
    "featured": false,
    "demo": true,
    "application_process": "Apply through the state women & child welfare portal or nearest Anganwadi / Gram Panchayat office with age, residence, and Aadhaar-seeded single bank account details.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "Delhi"
      },
      {
        "field": "gender",
        "operator": "eq",
        "value": "female"
      },
      {
        "field": "student",
        "operator": "eq",
        "value": true
      },
      {
        "field": "age",
        "operator": "lte",
        "value": 18
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 100000
      }
    ],
    "documents": [
      {
        "name": "Age & identity proof of woman/girl applicant and parent/guardian (if minor)"
      },
      {
        "name": "Household income or domicile proof & active single/joint bank passbook"
      },
      {
        "name": "Birth/MCP card or SHG registration details where applicable"
      }
    ],
    "sources": [
      {
        "url": "https://wcd.delhi.gov.in/",
        "application_url": "https://wcd.delhi.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "nanda-gaura-uk",
    "name": "Nanda Gaura Yojana (Uttarakhand)",
    "description": "₹11,000 birth grant and ₹51,000 Class 12 completion grant for girl children in low-income Uttarakhand families.",
    "benefits": "₹11,000 birth grant and ₹51,000 Class 12 completion grant for girl children in low-income Uttarakhand families.",
    "category": {
      "id": "women",
      "name": "Women & Child Welfare"
    },
    "level": "state",
    "state": "Uttarakhand",
    "department": "Government of Uttarakhand",
    "featured": false,
    "demo": true,
    "application_process": "Apply through the state women & child welfare portal or nearest Anganwadi / Gram Panchayat office with age, residence, and Aadhaar-seeded single bank account details.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "Uttarakhand"
      },
      {
        "field": "gender",
        "operator": "eq",
        "value": "female"
      },
      {
        "field": "age",
        "operator": "lte",
        "value": 20
      },
      {
        "field": "income",
        "operator": "lte",
        "value": 72000
      }
    ],
    "documents": [
      {
        "name": "Age & identity proof of woman/girl applicant and parent/guardian (if minor)"
      },
      {
        "name": "Household income or domicile proof & active single/joint bank passbook"
      },
      {
        "name": "Birth/MCP card or SHG registration details where applicable"
      }
    ],
    "sources": [
      {
        "url": "https://wecd.uk.gov.in/",
        "application_url": "https://wecd.uk.gov.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  },
  {
    "id": "pyari-behna-hp",
    "name": "Indira Gandhi Pyari Behna Sukh Samman Nidhi (HP)",
    "description": "₹1,500 monthly social empowerment assistance for eligible adult women residents aged 18–59 in Himachal Pradesh.",
    "benefits": "₹1,500 monthly social empowerment assistance for eligible adult women residents aged 18–59 in Himachal Pradesh.",
    "category": {
      "id": "women",
      "name": "Women & Child Welfare"
    },
    "level": "state",
    "state": "Himachal Pradesh",
    "department": "Government of Himachal Pradesh",
    "featured": false,
    "demo": true,
    "application_process": "Apply through the state women & child welfare portal or nearest Anganwadi / Gram Panchayat office with age, residence, and Aadhaar-seeded single bank account details.",
    "rules": [
      {
        "field": "state",
        "operator": "eq",
        "value": "Himachal Pradesh"
      },
      {
        "field": "gender",
        "operator": "eq",
        "value": "female"
      },
      {
        "field": "age",
        "operator": "gte",
        "value": 18
      },
      {
        "field": "age",
        "operator": "lte",
        "value": 59
      }
    ],
    "documents": [
      {
        "name": "Age & identity proof of woman/girl applicant and parent/guardian (if minor)"
      },
      {
        "name": "Household income or domicile proof & active single/joint bank passbook"
      },
      {
        "name": "Birth/MCP card or SHG registration details where applicable"
      }
    ],
    "sources": [
      {
        "url": "https://himachal.nic.in/",
        "application_url": "https://himachal.nic.in/",
        "verification_status": "Official portal reference · Catalog rule summary",
        "last_verified": "2026-12-01"
      }
    ]
  }
];

export function toSchemeSummary(detail: Detail): Scheme {
  const { application_process: _ap, rules: _r, documents: _d, sources: _s, ...summary } = detail;
  return summary;
}

export function getFallbackListing(params: {
  q?: string;
  category?: string;
  state?: string;
  level?: string;
  featured?: boolean;
  sort?: string;
  page?: number;
  page_size?: number;
}): Page {
  let filtered = FALLBACK_SCHEMES.slice();
  const q = (params.q || "").trim().toLowerCase();
  if (q) {
    const rawWords = (params.q || "").trim().split(/\s+/).filter(Boolean);
    filtered = filtered.filter((s) => {
      const haystack = [s.name, s.description, s.benefits, s.department, s.category.id]
        .join(" ")
        .toLowerCase();
      return rawWords.every((rw) => {
        const w = rw.toLowerCase();
        const terms = FALLBACK_SEARCH_SYNONYMS[rw] || FALLBACK_SEARCH_SYNONYMS[w] || [w];
        return terms.some((term) => haystack.includes(term));
      });
    });
  }
  if (params.category) {
    filtered = filtered.filter((s) => s.category.id === params.category);
  }
  if (params.state) {
    filtered = filtered.filter((s) => s.state === params.state || s.state === null);
  }
  if (params.level) {
    filtered = filtered.filter((s) => s.level === params.level);
  }
  if (params.featured !== undefined) {
    filtered = filtered.filter((s) => s.featured === params.featured);
  }

  const sort = params.sort || "featured";
  filtered.sort((a, b) => {
    if (sort === "featured" && a.featured !== b.featured) {
      return a.featured ? -1 : 1;
    }
    if (params.state && (a.state === params.state) !== (b.state === params.state)) {
      return a.state === params.state ? -1 : 1;
    }
    if (sort === "name_desc") {
      return b.name.localeCompare(a.name) || a.id.localeCompare(b.id);
    }
    return a.name.localeCompare(b.name) || a.id.localeCompare(b.id);
  });

  const pageSize = Math.max(1, Math.min(200, params.page_size || 12));
  const total = filtered.length;
  const page = Math.max(1, params.page || 1);
  const start = (page - 1) * pageSize;
  const items = filtered.slice(start, start + pageSize).map(toSchemeSummary);
  return { items, total, page, page_size: pageSize };
}

export function getFallbackDetail(id: string): Detail | undefined {
  return FALLBACK_SCHEMES.find((s) => s.id === id);
}

const RULE_LABELS: Record<string, string> = {
  age: "Age",
  income: "Annual household income",
  occupation: "Occupation",
  state: "State or union territory",
  residence: "Residence",
  bpl: "BPL status",
  farmer: "Farmer status",
  landholding: "Landholding",
  student: "Current student status",
  education: "Education level",
  disability: "Disability status",
  gender: "Gender",
  social_category: "Social category",
  minority: "Minority community status",
  employment: "Employment status",
  marital_status: "Marital status",
  street_vendor: "Street vendor status",
  pregnancy_or_recent_birth: "Pregnancy or recent birth",
  daughter_under_ten: "Girl child's age and guardian relationship",
};

function formatRuleValue(field: string, value: unknown): string {
  if (Array.isArray(value)) return value.map((v) => formatRuleValue(field, v)).join(", ");
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (field === "income" && typeof value === "number") return `INR ${value.toLocaleString("en-US")}`;
  if (field === "landholding" && typeof value === "number") return `${value} hectares`;
  if (field === "age" && typeof value === "number") return `${value} years`;
  return String(value).replaceAll("_", " ");
}

export function evaluateFallbackEligibility(profile: Record<string, unknown>): Results {
  const matches: Match[] = FALLBACK_SCHEMES.map((scheme) => {
    const checks = scheme.rules.map((rule) => {
      const actual = profile[rule.field];
      const opWord =
        rule.operator === "eq"
          ? "must be"
          : rule.operator === "gte"
            ? "must be at least"
            : rule.operator === "lte"
              ? "must be at most"
              : "must be one of";
      const req = `${RULE_LABELS[rule.field] || rule.field} ${opWord} ${formatRuleValue(rule.field, rule.value)}`;
      if (actual === undefined || actual === null || actual === "") {
        return {
          field: rule.field,
          outcome: "missing" as const,
          explanation: `${req}. This information was not provided.`,
        };
      }
      let passes = false;
      if (rule.operator === "eq") passes = actual === rule.value;
      else if (rule.operator === "gte") passes = Number(actual) >= Number(rule.value);
      else if (rule.operator === "lte") passes = Number(actual) <= Number(rule.value);
      else if (rule.operator === "in" && Array.isArray(rule.value)) passes = rule.value.includes(String(actual));
      return {
        field: rule.field,
        outcome: (passes ? "pass" : "fail") as "pass" | "fail",
        explanation: `${req}. Your answer: ${formatRuleValue(rule.field, actual)}.`,
      };
    });

    const outcomes = new Set(checks.map((c) => c.outcome));
    let status: Status = "likely";
    if (outcomes.has("fail")) status = "ineligible";
    else if (checks.length === 0 || outcomes.has("missing")) status = "possible";

    return { scheme: toSchemeSummary(scheme), status, checks };
  });

  const order: Record<Status, number> = { likely: 0, possible: 1, ineligible: 2 };
  matches.sort((a, b) => {
    if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
    const missDiff =
      a.checks.filter((c) => c.outcome === "missing").length -
      b.checks.filter((c) => c.outcome === "missing").length;
    if (missDiff !== 0) return missDiff;
    const score = (m: Match) => {
      const passed = new Set(m.checks.filter((c) => c.outcome === "pass").map((c) => c.field));
      let s = 0;
      if (passed.has("state")) s += 4;
      for (const f of ["student", "farmer", "disability", "street_vendor", "pregnancy_or_recent_birth", "daughter_under_ten"]) {
        if (passed.has(f)) { s += 3; break; }
      }
      if (profile.student === true && (m.scheme.category.id === "education" || m.scheme.category.id === "employment")) s += 3;
      if (profile.farmer === true && m.scheme.category.id === "agriculture") s += 3;
      if (profile.disability === true && m.scheme.category.id === "disability") s += 3;
      if (profile.occupation === "business" && m.scheme.category.id === "business") s += 3;
      if (m.scheme.featured) s += 1;
      return -s;
    };
    const sDiff = score(a) - score(b);
    if (sDiff !== 0) return sDiff;
    return a.scheme.name.localeCompare(b.scheme.name);
  });

  const counts: Record<Status, number> = { likely: 0, possible: 0, ineligible: 0 };
  const categories: Record<string, number> = {};
  for (const m of matches) {
    counts[m.status] += 1;
    categories[m.scheme.category.name] = (categories[m.scheme.category.name] || 0) + 1;
  }

  return { items: matches, counts, categories };
}
