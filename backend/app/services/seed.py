import csv
from datetime import date
import gzip
import json
import os
import re
from pathlib import Path

from sqlalchemy import or_, select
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
    "pmuy": [
        "Adult woman's Aadhaar card & proof of address (household must not hold an active LPG connection)",
        "BPL / SECC-2011 / Antyodaya / PMAY-G / SC-ST household category proof or ration card",
        "Active bank passbook for LPG subsidy DBT transfer",
    ],
    "mgnrega": [
        "Adult rural household residence proof & photograph for Gram Panchayat Job Card application",
        "Aadhaar-linked bank or Post Office passbook for wage DBT",
    ],
    "sbm-g": [
        "Rural household identity proof & non-functional/absent toilet self-declaration",
        "Bank passbook for ₹12,000 IHHL stage incentive transfer",
    ],
    "mudra": [
        "Micro-enterprise business plan / Udyam registration certificate",
        "Applicant KYC (Aadhaar/PAN/Voter ID) & last 6 months bank statement",
    ],
    "pm-vishwakarma": [
        "Aadhaar + mobile verification & traditional artisan trade self-declaration",
        "Active bank passbook & Ration Card for family verification",
    ],
    "svanidhi": [
        "Certificate of Vending (CoV) or Letter of Recommendation from Town Vending Committee / ULB",
        "Aadhaar-linked active mobile & savings bank account",
    ],
    "ignoaps": [
        "Age proof confirming 60+ years & BPL household certificate",
        "Domicile proof & bank/Post Office passbook for NSAP monthly pension DBT",
    ],
    "pmfby": [
        "Land ownership (RoR/Khata) or valid tenant/sharecropper cultivation agreement",
        "Sowing certificate, Aadhaar & bank passbook for crop insurance enrolment",
    ],
    "pmjdy": [
        "Officially Valid Document (Aadhaar, Voter ID, Driving Licence, PAN, or MGNREGA Job Card)",
        "Recent passport photograph for zero-balance BSBD account & RuPay card",
    ],
    "subhadra-odisha": [
        "NFSA / SFSS Ration Card or income proof (<= ₹2.5 Lakh) & Odisha residence",
        "Single-holder Aadhaar-enabled (NPCI DBT-seeded) bank account & e-KYC",
    ],
    "mahtari-vandan-cg": [
        "Chhattisgarh domicile proof & marriage/widowhood certificate (age 21+)",
        "Aadhaar-seeded individual bank passbook & non-taxpayer declaration",
    ],
    "ladki-bahin": [
        "Maharashtra domicile certificate / ration card (15+ years residence) & age proof (21–65)",
        "Family income certificate (<= ₹2.5 Lakh) & Aadhaar-linked bank passbook",
    ],
    "kanya-sumangala-up": [
        "Birth certificate / school or degree admission proof & Uttar Pradesh domicile",
        "Family income certificate (<= ₹3 Lakh) & girl/mother bank passbook",
    ],
    "kcc": [
        "Cultivable land record (Khata/7-12/RoR) & crop sowing area details",
        "Farmer KYC identity & bank passbook at cooperative/regional rural/commercial bank",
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
    "pmuy": "Apply online at pmuy.gov.in or at your nearest LPG distributor (Indane, Bharatgas, HP Gas) with e-KYC, BPL/deprived category proof, and a bank passbook to receive a deposit-free LPG connection and first refill.",
    "mgnrega": "Apply at your local Gram Panchayat for a MGNREGA Job Card with adult household details and bank passbook, then submit a dated demand for unskilled work to receive guaranteed wage employment within 15 days.",
    "sbm-g": "Register at sbm.gov.in (Citizen Registration → IHHL) or through your Gram Panchayat with rural residence and bank details; incentives are released after geo-tagged verification of toilet construction.",
    "pm-vishwakarma": "Visit pmvishwakarma.gov.in via a Common Service Centre (CSC) with Aadhaar biometric e-KYC, select one of 18 eligible artisan trades, complete basic skill verification, and access ₹15,000 toolkit voucher plus collateral-free credit.",
    "svanidhi": "Apply at pmsvanidhi.mohua.gov.in or an Urban Local Body (ULB) / CSC with mobile OTP and Certificate of Vending (CoV) or ULB recommendation letter for progressive ₹10k–₹50k working-capital tranches.",
    "pmfby": "Enrol before seasonal Kharif/Rabi cut-off dates via pmfby.gov.in, your bank branch (for KCC crop loan holders), or a CSC with land/tenancy records and sowing certificate.",
    "ignoaps": "Submit BPL family card, age 60+ proof, and Aadhaar-linked bank/Post Office details to your Gram Panchayat or Municipal Social Welfare officer under NSAP.",
    "pmjdy": "Visit any public/private bank branch or Bank Mitra (Business Correspondent) outlet with Aadhaar/OVD and zero initial deposit to open a Jan Dhan BSBD account with free RuPay debit card.",
    "subhadra-odisha": "Submit your e-KYC application on subhadra.odisha.gov.in or nearest Mo Seba Kendra / Anganwadi centre with NPCI-seeded Aadhaar bank account for ₹5,000 half-yearly DBT instalments.",
    "mahtari-vandan-cg": "Apply through mahtarivandan.cgstate.gov.in or nearest Anganwadi/Ward office in Chhattisgarh with marriage/widowhood proof, Aadhaar, and DBT-linked individual bank account.",
    "ladki-bahin": "Apply via Narishakti Doot app or ladakibahin.maharashtra.gov.in with domicile proof, <= ₹2.5 Lakh income verification, and single Aadhaar-seeded bank passbook.",
    "kanya-sumangala-up": "Register at mksy.up.gov.in under the relevant stage (birth, immunization, Class 1/6/9 admission, or degree/diploma entry) with UP domicile and <= ₹3 Lakh family income proof.",
    "mssc": "Visit any India Post office or authorized public/private sector bank branch with KYC documents and form to deposit ₹1,000 to ₹2,00,000 for 2 years at 7.5% p.a. compounded quarterly.",
    "ddu-gky": "Register at kaushalpanjee.nic.in or contact your district rural skill training partner (PIA) with rural residence & age 15–35 proof for free residential training and placement.",
    "naps": "Create a candidate profile on apprenticeshipindia.gov.in, complete Aadhaar e-KYC, upload academic/ITI marksheets, and apply directly to registered industry apprenticeship openings.",
    "pmfme": "Submit an individual micro food enterprise or SHG upgradation proposal on pmfme.mofpi.gov.in for District Resource Person (DRP) handholding and 35% credit-linked capital subsidy.",
    "kcc": "Apply via your cooperative/commercial/rural bank branch or CSC with landholding record and crop plan for subsidized Kisan Credit Card working-capital limit.",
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
MYSCHEME_SEED = DEFAULT_SEED.with_name("myscheme_catalog.tsv.gz")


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


def seed(db: Session, path: Path = DEFAULT_SEED, extra_path: Path | None = MYSCHEME_SEED):
    for key, (name, _) in CATALOG.items():
        db.merge(Category(id=key, name=name))
    db.flush()
    existing_ids = set(db.scalars(select(Scheme.id)))

    with path.open(encoding="utf-8", newline="") as stream:
        for row in csv.reader(stream, delimiter="|"):
            scheme_id, name, category, department, description, rules, url, *extras = row
            state, featured = (extras + ["", ""])[:2]
            scheme = db.get(Scheme, scheme_id) if scheme_id in existing_ids else None
            if scheme is None:
                scheme = Scheme(id=scheme_id)
                db.add(scheme)
                existing_ids.add(scheme_id)
            scheme.name = name
            scheme.category_id = category
            scheme.department = department
            scheme.description = description
            scheme.benefits = description
            scheme.state = state or None
            scheme.level = "state" if state else "central"
            scheme.featured = featured == "1"
            scheme.demo = False
            scheme.application_process = SCHEME_PROCESS.get(
                scheme_id, CATEGORY_PROCESS[category]
            )
            expressions = ([f"state={state}"] if state else []) + [r for r in rules.split(";") if r.strip()]
            replace_changed(scheme, "rules", Rule, [rule_record(expression) for expression in expressions])
            doc_names = SCHEME_DOCS.get(scheme_id) or CATALOG[category][1]
            replace_changed(scheme, "documents", Document, [{"name": doc} for doc in doc_names])
            replace_changed(scheme, "sources", Source, [{
                "url": url,
                "application_url": url,
                "verification_status": "Official portal · Indicative summary",
                "last_verified": LAST_VERIFIED_DATE,
            }])
    db.flush()

    if extra_path is not None and extra_path.exists():
        needs_text_cleanup = (
            db.scalar(
                select(Scheme.id)
                .where(
                    or_(
                        Scheme.description.contains("<"),
                        Scheme.description.contains("1. "),
                        Scheme.description.contains("&amp;"),
                        Scheme.benefits.contains("<"),
                        Scheme.benefits.contains("&amp;"),
                        Scheme.name.startswith('"'),
                    )
                )
                .limit(1)
            )
            is not None
        )
        batch: list[Scheme] = []
        updates: list[dict[str, str]] = []
        with gzip.open(extra_path, "rt", encoding="utf-8", newline="") as stream:
            for row in csv.reader(stream, delimiter="|"):
                if not row:
                    continue
                (
                    scheme_id,
                    name,
                    category,
                    department,
                    description,
                    benefits,
                    process,
                    rules_str,
                    docs_str,
                    official_url,
                    apply_url,
                    state,
                    scraped_at,
                ) = row
                if category not in CATALOG:
                    continue
                if scheme_id in existing_ids:
                    if needs_text_cleanup:
                        updates.append(
                            {
                                "id": scheme_id,
                                "name": name,
                                "department": department,
                                "description": description,
                                "benefits": benefits or description,
                                "application_process": process or CATEGORY_PROCESS[category],
                            }
                        )
                    continue
                existing_ids.add(scheme_id)
                expressions = ([f"state={state}"] if state else []) + [
                    r for r in rules_str.split(";") if r.strip()
                ]
                doc_list = [d for d in docs_str.split("||") if d.strip()] or CATALOG[category][1]
                try:
                    verified_date = date.fromisoformat(scraped_at) if scraped_at else LAST_VERIFIED_DATE
                except ValueError:
                    verified_date = LAST_VERIFIED_DATE
                batch.append(
                    Scheme(
                        id=scheme_id,
                        name=name,
                        category_id=category,
                        department=department,
                        description=description,
                        benefits=benefits or description,
                        application_process=process or CATEGORY_PROCESS[category],
                        state=state or None,
                        level="state" if state else "central",
                        featured=False,
                        demo=False,
                        rules=[Rule(**rule_record(expr)) for expr in expressions],
                        documents=[Document(name=doc) for doc in doc_list],
                        sources=[
                            Source(
                                url=official_url,
                                application_url=apply_url or official_url,
                                verification_status="myScheme.gov.in · Verify on portal",
                                last_verified=verified_date,
                            )
                        ],
                    )
                )
                if len(batch) >= 500:
                    db.add_all(batch)
                    db.flush()
                    batch.clear()
        if batch:
            db.add_all(batch)
            db.flush()
        if updates:
            from sqlalchemy import update

            for i in range(0, len(updates), 500):
                db.execute(update(Scheme), updates[i : i + 500])
            db.flush()


if __name__ == "__main__":
    with Session(engine) as session, session.begin():
        seed(session, Path(os.getenv("SCHEME_SEED_PATH", DEFAULT_SEED)))
