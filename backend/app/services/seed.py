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
    ],
    "udid-card": [
        "Disability assessment certificate from notified Medical Authority",
        "Identity & address proof + recent passport photograph",
    ],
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
            scheme.application_process = (
                "Open the official reference and locate the current scheme guidance. "
                "Confirm the application window, required documents and submission channel with the responsible department."
            )
            expressions = ([f"state={state}"] if state else []) + rules.split(";")
            replace_changed(scheme, "rules", Rule, [rule_record(expression) for expression in expressions])
            doc_names = SCHEME_DOCS.get(scheme_id) or CATALOG[category][1]
            replace_changed(scheme, "documents", Document, [{"name": doc} for doc in doc_names])
            replace_changed(scheme, "sources", Source, [{
                "url": url,
                "application_url": url,
                "verification_status": "Official government portal reference",
                "last_verified": LAST_VERIFIED_DATE,
            }])
    db.flush()


if __name__ == "__main__":
    with Session(engine) as session, session.begin():
        seed(session, Path(os.getenv("SCHEME_SEED_PATH", DEFAULT_SEED)))
