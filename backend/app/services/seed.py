import csv
from datetime import date
import json
import os
import re
from pathlib import Path

from sqlalchemy.orm import Session

from app.core.db import engine
from app.models.catalog import Category, Document, Rule, Scheme, Source

LAST_VERIFIED_DATE = date(2026, 12, 1)

CATALOG = {
    "agriculture": (
        "Agriculture",
        [
            "Land ownership or cultivation record (RoR / Khata / 7-12 extract)",
            "Bank passbook linked with mobile number for Direct Benefit Transfer",
            "Government identity & domicile proof (Aadhaar / Voter ID)",
        ],
    ),
    "education": (
        "Education & Scholarships",
        [
            "Previous qualifying examination marksheet & institutional bonafide certificate",
            "Annual family income certificate issued by competent authority",
            "Student bank account details & valid government identity proof",
        ],
    ),
    "health": (
        "Healthcare",
        [
            "Household ration / SECC beneficiary family record or BPL card",
            "Government identity proof for eligible family members",
            "Active mobile number & bank account for cashless/reimbursement records",
        ],
    ),
    "women": (
        "Women & Child Welfare",
        [
            "Age & identity proof of woman/girl applicant and parent/guardian (if minor)",
            "Household income or domicile proof & active single/joint bank passbook",
            "Birth/MCP card or SHG registration details where applicable",
        ],
    ),
    "employment": (
        "Employment",
        [
            "Highest educational qualification / marksheet or skill trade certificate",
            "Identity, age & state domicile proof",
            "Active savings bank account for stipend/DBT credit",
        ],
    ),
    "business": (
        "Entrepreneurship",
        [
            "Business / Udyam registration or project proposal with cost estimate",
            "Identity, address proof & artisan/trade certificate (if applicable)",
            "Active business or savings bank account statement",
        ],
    ),
    "housing": (
        "Housing",
        [
            "Household income certificate & non-pucca/ownership status declaration",
            "Identity, residence & electricity/plot allotment details",
            "Bank passbook for subsidy disbursement",
        ],
    ),
    "senior": (
        "Senior Citizens",
        [
            "Age proof confirming senior citizen threshold (60+ or 80+ years)",
            "Income / BPL / pensioner declaration & address proof",
            "Bank / Post Office savings passbook linked for DBT",
        ],
    ),
    "disability": (
        "Disability Assistance",
        [
            "UDID Card or medical disability certificate (40%+ impairment)",
            "Annual household income & residence certificate",
            "Government identity proof & bank account details",
        ],
    ),
    "finance": (
        "Financial Inclusion",
        [
            "KYC identity & current residential address proof",
            "Active bank / Post Office account details & nominee declaration",
            "Passport-size photograph & mobile number for SMS alerts",
        ],
    ),
}

SCHEME_DOCS = {
    "pm-kisan": [
        "Landholding / cultivation record in applicant family name",
        "Bank passbook enabled for Aadhaar-based DBT (NPCI seeded)",
        "Identity & state residence verification",
    ],
    "csss": [
        "Class 12 / higher secondary board marksheet (top 20 percentile / 80%+)",
        "College admission receipt & online institution verification on NSP",
        "Annual household income certificate & bank passbook",
    ],
    "pm-vidyalaxmi": [
        "Admission letter from QHEI (NAAC/NIRF-listed institution)",
        "Course fee schedule & parental income proof (for interest subvention)",
        "Co-applicant & student KYC + academic marksheets",
    ],
    "nats": [
        "Engineering/general degree or diploma provisional certificate / marksheet",
        "Active student registration on NATS portal & bank account",
        "Government identity proof & passport photograph",
    ],
    "pm-surya-ghar": [
        "Recent residential electricity bill & consumer number",
        "Rooftop ownership / consent & technical feasibility approval",
        "Bank passbook for rooftop solar subsidy credit",
    ],
    "pm-jay": [
        "PM-JAY / SECC family eligibility ID or Ration Card",
        "Government identity proof of patient at empanelled hospital",
        "Pre-authorisation & Arogya Mitra verification at hospital helpdesk",
    ],
    "udid-card": [
        "Disability assessment certificate from notified Medical Authority",
        "Identity & address proof + recent passport photograph",
    ],
}
SCHEME_PROCESS = {
    "pm-kisan": "Visit pmkisan.gov.in (Farmers Corner → New Farmer Registration), verify Aadhaar + mobile OTP, submit land Khata/Khatauni details, and complete mandatory e-KYC (PM-KISAN excludes institutional landholders and income-tax payers).",
    "pm-jay": "Check family eligibility at beneficiary.nha.gov.in using mobile/ration card/SECC ID, visit any empanelled public or private hospital's Arogya Mitra desk with photo ID, and obtain cashless pre-authorisation before treatment.",
    "pmay-g": "Confirm SECC 2011 / Awaas+ household priority status at your Gram Panchayat or pmayg.nic.in, submit Aadhaar-linked bank details and job card, and receive instalments across plinth, lintel, and roof geo-tagged stages.",
    "pmay-u": "Apply online at pmaymis.gov.in or your Urban Local Body (ULB) ward office under BLC/AHP/ISS vertical with non-pucca/income proof and Aadhaar KYC.",
    "csss": "Register on scholarships.gov.in (NSP OTR), verify Class 12 board top-20 percentile merit & college admission details, upload annual family income certificate, and await institute + state nodal verification.",
    "pm-vidyalaxmi": "Obtain admission to a listed Quality Higher Education Institution (QHEI), apply through the unified pmvidyalaxmi.co.in portal across participating banks, and upload family income proof if claiming 3 percent interest subvention.",
    "nats": "Register on nats.education.gov.in as a student after graduation or diploma, complete institutional verification, and apply to posted industrial/public apprenticeship vacancies for monthly DBT stipend.",
    "mudra": "Prepare a simple micro-enterprise project estimate, apply at udyamimitra.in or a scheduled commercial bank / NBFC branch under Shishu (up to ₹50k), Kishore, or Tarun categories with no collateral.",
    "sukanya": "Open a Sukanya Samriddhi Account for a girl child below age 10 at any India Post office or authorised bank branch with the girl's birth certificate and parent/guardian KYC + minimum ₹250 initial deposit.",
    "pm-surya-ghar": "Register with your electricity consumer number on pmsuryaghar.gov.in, apply for DISCOM feasibility approval, install rooftop solar through an empanelled vendor, and claim DBT subsidy post net-meter inspection.",
    "udid-card": "Submit online registration at swavlambancard.gov.in with identity proof and medical records, schedule assessment at your district government hospital medical board, and download your digital UDID card.",
}

CATEGORY_PROCESS = {
    "agriculture": "Register on the official agriculture portal or nearest Krishi/CSC centre with land records (RoR/Khata) and Aadhaar-seeded bank passbook for DBT verification.",
    "education": "Complete One-Time Registration (OTR) on the official scholarship portal, submit academic marksheets and income certificates, and get digital verification from your current institution.",
    "health": "Verify household eligibility on the official health portal using Ration/SECC ID, and present valid photo ID at an empanelled hospital helpdesk for cashless or reimbursement coverage.",
    "women": "Apply through the state women & child welfare portal or nearest Anganwadi / Gram Panchayat office with age, residence, and Aadhaar-seeded single bank account details.",
    "employment": "Register on the designated skill or employment portal with educational/trade certificates and Aadhaar KYC to enrol in verified training batches or paid placements.",
    "business": "Prepare a basic enterprise plan (or Udyam registration) and submit via the official credit portal or participating public sector bank / CSC centre.",
    "housing": "Submit household income and housing status verification through your Gram Panchayat, Municipal Body, or designated housing portal for geo-tagged stage release.",
    "senior": "Submit age proof (60+/70+/80+) and income/pension declaration at your local Panchayat, Municipality, Bank, or Post Office branch along with KYC.",
    "disability": "Upload your UDID card / medical disability certificate and household income proof on the official empowerment portal or district social welfare office.",
    "finance": "Visit your bank branch, Business Correspondent (Bank Mitra), or Post Office with Aadhaar/KYC and nominee details to activate micro-insurance or savings enrolment.",
}
DEFAULT_SEED = Path(__file__).resolve().parents[3] / "database" / "seed_data" / "catalog.tsv"


def rule_record(expression):
    field, symbol, raw = re.split(r"(>=|<=|=)", expression, maxsplit=1)
    if "," in raw:
        return {"field": field, "operator": "in", "value": raw.split(",")}
    try:
        value = json.loads(raw)
    except json.JSONDecodeError:
        value = raw
    return {"field": field, "operator": {">=": "gte", "<=": "lte", "=": "eq"}[symbol], "value": value}


def replace_changed(scheme, attr, model, records):
    current = getattr(scheme, attr)
    if len(current) != len(records) or any(
        any(getattr(row, key) != value for key, value in record.items())
        for row, record in zip(current, records)
    ):
        setattr(scheme, attr, [model(**record) for record in records])


def seed(db: Session, path: Path = DEFAULT_SEED):
    for key, (name, _) in CATALOG.items():
        db.merge(Category(id=key, name=name))
    db.flush()
    with path.open(encoding="utf-8", newline="") as stream:
        for row in csv.reader(stream, delimiter="|"):
            scheme_id, name, category, department, description, rules, url, *extras = row
            state, featured = (extras + ["", ""])[:2]
            scheme = db.get(Scheme, scheme_id)
            if scheme is None:
                scheme = Scheme(id=scheme_id)
                db.add(scheme)
            scheme.name = name
            scheme.category_id = category
            scheme.department = department
            scheme.description = description
            scheme.benefits = description
            scheme.state = state or None
            scheme.level = "state" if state else "central"
            scheme.featured = featured == "1"
            scheme.demo = True
            scheme.application_process = SCHEME_PROCESS.get(
                scheme_id, CATEGORY_PROCESS[category]
            )
            expressions = ([f"state={state}"] if state else []) + rules.split(";")
            replace_changed(scheme, "rules", Rule, [rule_record(expression) for expression in expressions])
            doc_names = SCHEME_DOCS.get(scheme_id) or CATALOG[category][1]
            replace_changed(scheme, "documents", Document, [{"name": doc} for doc in doc_names])
            replace_changed(scheme, "sources", Source, [{
                "url": url,
                "application_url": url,
                "verification_status": "Official portal reference · Catalog rule summary",
                "last_verified": LAST_VERIFIED_DATE,
            }])
    db.flush()


if __name__ == "__main__":
    with Session(engine) as session, session.begin():
        seed(session, Path(os.getenv("SCHEME_SEED_PATH", DEFAULT_SEED)))
