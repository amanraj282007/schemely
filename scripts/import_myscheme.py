"""Cleanly import and normalize real myScheme.gov.in schemes into myscheme_catalog.tsv.gz.

Preserves all hand-curated flagship schemes in catalog.tsv without duplicating slugs/titles,
maps categories onto Schemely's 10 canonical sectors, normalizes all 36 States & UTs,
and extracts only conservative, explicit structured rules without inventing criteria.
"""

from __future__ import annotations

import csv
import gzip
import html
import json
import re
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))

from app.core.states import STATES  # noqa: E402

CURATED_TSV = ROOT / "database" / "seed_data" / "catalog.tsv"
OUT_GZ = ROOT / "database" / "seed_data" / "myscheme_catalog.tsv.gz"

STATE_ALIASES = {
    "central": "",
    "all": "",
    "dadra & nagar haveli and daman & diu": "Dadra and Nagar Haveli and Daman and Diu",
    "jammu & kashmir": "Jammu and Kashmir",
    "andaman & nicobar islands": "Andaman and Nicobar Islands",
}
CANONICAL_STATES = {s.lower(): s for s in STATES}

CASTE_MAP = {
    "SC": "sc",
    "ST": "st",
    "OBC": "obc",
    "General": "general",
    "EWS": "ews",
}


def clean_text(raw: str | None, max_len: int, strip_quotes: bool = False) -> str:
    if not raw or raw.strip().lower() in {"null", "none", "n/a", "na"}:
        return ""
    text = raw
    for _ in range(5):
        unescaped = html.unescape(text)
        if unescaped == text:
            break
        text = unescaped
    # Convert block/break/table HTML tags into clean punctuation before stripping remaining tags
    text = re.sub(r"<\s*(?:br\s*/?|/(?:p|li|div|tr|td|th))\s*>", " · ", text, flags=re.I)
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"<[a-zA-Z!/][^>]*$", "", text)
    text = re.sub(r"\[([^\]]+)\]\((https?://[^)]+)\)", r"\1 (\2)", text)
    text = re.sub(r"[*_`#>]+", " ", text)
    text = text.replace("\u00a0", " ").replace("|", " - ").replace("\r", " ").replace("\n", " ")
    # Collapse repeated markdown numbered lists ("1. ... 1. ...") into clean middle dots
    text = re.sub(r"(?:^|\s)(?:\d{1,2}\.|[•●▪])\s+", " · ", text)
    text = re.sub(r"(?:\s*·\s*)+", " · ", text)
    text = re.sub(r"\s+", " ", text).strip(" ·-")
    if strip_quotes:
        text = text.strip('"\' ')
    if len(text) <= max_len:
        return text
    cut = text[: max_len - 1].rsplit(" ", 1)[0].strip(" ·,.;:-")
    return (cut or text[: max_len - 1]).rstrip(" ·,.;:-") + "…"


def norm_key(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "", name.lower())


def map_state(raw_state: str | None) -> str | None:
    s = (raw_state or "").strip()
    if not s:
        return ""
    low = s.lower()
    if low in STATE_ALIASES:
        return STATE_ALIASES[low]
    if low in CANONICAL_STATES:
        return CANONICAL_STATES[low]
    return None


def map_category(raw_cat: str, name: str, desc: str, row: dict[str, str]) -> str:
    cat = (raw_cat or "").lower()
    blob = f"{cat} {name} {desc}".lower()

    if row.get("eligibility_disability", "").strip().lower() == "true" or any(
        k in cat for k in ("disab", "divyang", "pwd")
    ):
        return "disability"
    if any(k in cat for k in ("women", "child", "girl")) or row.get("eligibility_gender", "").strip().lower() == "female":
        return "women"
    if any(k in cat for k in ("agriculture", "rural & environment", "fisheries", "animal", "farmer", "dairy")):
        return "agriculture"
    if any(k in cat for k in ("education", "learning", "scholarship", "fellowship", "student")):
        return "education"
    if any(k in cat for k in ("health", "wellness", "medical", "nutrition")):
        return "health"
    if any(k in cat for k in ("housing", "shelter")):
        return "housing"
    if any(k in cat for k in ("business", "entrepreneur", "msme", "startup", "handloom", "artisan", "craft")):
        return "business"
    if any(k in cat for k in ("skill", "employment", "labour", "apprentice", "livelihood")):
        return "employment"
    if any(k in cat for k in ("banking", "financial", "insurance")):
        return "finance"

    # Secondary classification for Social welfare / Sports / Science / Transport
    if any(k in blob for k in ("senior citizen", "old age", "elderly", "widow pension", "vridha", "pension")):
        return "senior"
    if any(k in blob for k in ("disability", "disabled", "divyang", "handicapped", "prosthetic", "wheelchair", "blind", "deaf")):
        return "disability"
    if any(k in blob for k in ("pregnant", "maternity", "mahila", "girl child", "kanya", "bride", "marriage assistance", "widow")):
        return "women"
    if any(k in blob for k in ("scholarship", "student", "hostel", "tuition", "fellowship", "school", "college", "phd")):
        return "education"
    if any(k in blob for k in ("farmer", "kisan", "crop", "irrigation", "tractor", "fishermen", "livestock", "poultry", "dairy")):
        return "agriculture"
    if any(k in blob for k in ("hospital", "treatment", "surgery", "health", "medical", "disease", "clinic", "vaccine")):
        return "health"
    if any(k in blob for k in ("house", "housing", "awas", "shelter", "homeless", "toilet")):
        return "housing"
    if any(k in blob for k in ("loan", "enterprise", "startup", "artisan", "weaver", "msme", "industry", "subsidy")):
        return "business"
    if any(k in blob for k in ("training", "skill", "employment", "wage", "worker", "labour", "labor", "unemployed", "placement")):
        return "employment"
    return "finance"


def parse_rules(row: dict[str, str]) -> list[str]:
    rules: list[str] = []
    age_min_raw = (row.get("eligibility_age_min") or "").strip()
    age_max_raw = (row.get("eligibility_age_max") or "").strip()
    age_min = int(float(age_min_raw)) if re.fullmatch(r"\d+(\.\d+)?", age_min_raw) else None
    age_max = int(float(age_max_raw)) if re.fullmatch(r"\d+(\.\d+)?", age_max_raw) else None

    if age_min is not None and 1 <= age_min <= 100:
        rules.append(f"age>={age_min}")
    if age_max is not None and 1 <= age_max <= 100 and (age_min is None or age_max >= age_min):
        rules.append(f"age<={age_max}")

    gender = (row.get("eligibility_gender") or "").strip().lower()
    if gender in {"female", "male"}:
        rules.append(f"gender={gender}")

    residence = (row.get("eligibility_residence") or "").strip().lower()
    if residence in {"rural", "urban"}:
        rules.append(f"residence={residence}")

    inc_raw = (row.get("eligibility_income_max") or "").strip()
    if re.fullmatch(r"\d+(\.\d+)?", inc_raw):
        inc = int(float(inc_raw))
        if 1000 <= inc <= 10_000_000:
            rules.append(f"income<={inc}")

    if (row.get("eligibility_bpl") or "").strip().lower() == "true":
        rules.append("bpl=true")
    if (row.get("eligibility_disability") or "").strip().lower() == "true":
        rules.append("disability=true")

    caste_raw = (row.get("eligibility_caste") or "").strip()
    if caste_raw.startswith("["):
        try:
            items = [CASTE_MAP[c] for c in json.loads(caste_raw) if c in CASTE_MAP]
            if items and len(items) < 4:
                rules.append("social_category=" + ",".join(dict.fromkeys(items)))
        except json.JSONDecodeError:
            pass

    return rules


def parse_docs(raw_docs: str | None) -> list[str]:
    if not raw_docs or raw_docs.strip().lower() in {"null", "none"}:
        return []
    out: list[str] = []
    for line in re.split(r"[\r\n]+", raw_docs):
        item = re.sub(r"^\s*(?:\d+[\.\)]\s*|[-*•]+\s*)", "", line).strip()
        item = clean_text(item, 185)
        if item and len(item) >= 4 and item not in out:
            out.append(item)
        if len(out) >= 5:
            break
    return out


def clean_url(raw: str | None) -> str:
    if not raw:
        return ""
    u = raw.strip().split()[0].replace("|", "")
    if u.startswith(("https://", "http://")) and len(u) <= 490:
        return u
    return ""


def main(source_csv: Path) -> None:
    curated_ids: set[str] = set()
    curated_names: set[str] = set()
    with CURATED_TSV.open(encoding="utf-8", newline="") as f:
        for row in csv.reader(f, delimiter="|"):
            if not row:
                continue
            curated_ids.add(row[0].strip())
            curated_names.add(norm_key(row[1]))

    seen_ids = set(curated_ids)
    seen_names = set(curated_names)
    cats: Counter[str] = Counter()
    states_count: Counter[str] = Counter()
    written = 0
    skipped = 0

    with source_csv.open(encoding="utf-8", newline="") as fin, gzip.open(
        OUT_GZ, "wt", encoding="utf-8", newline=""
    ) as fout:
        writer = csv.writer(fout, delimiter="|", lineterminator="\n")
        for row in csv.DictReader(fin):
            slug = re.sub(r"[^a-z0-9-]+", "-", (row.get("slug") or "").strip().lower()).strip("-")[:78]
            name = clean_text(row.get("name"), 195, strip_quotes=True)
            if not slug or not name:
                skipped += 1
                continue
            nkey = norm_key(name)
            if slug in seen_ids or nkey in seen_names:
                skipped += 1
                continue

            state = map_state(row.get("state"))
            if state is None:
                skipped += 1
                continue

            desc = clean_text(row.get("description"), 460)
            benefits = clean_text(row.get("benefits"), 500) or desc
            if not desc:
                skipped += 1
                continue

            dept = clean_text(row.get("department"), 195) or clean_text(row.get("ministry"), 195) or (
                f"Government of {state}" if state else "Government of India"
            )
            cat_id = map_category(row.get("category") or "", name, desc, row)
            process = clean_text(row.get("application_process"), 640)
            docs = parse_docs(row.get("documents_required"))
            rules = parse_rules(row)
            official_url = clean_url(row.get("official_url")) or f"https://www.myscheme.gov.in/schemes/{slug}"
            apply_url = clean_url(row.get("apply_url")) or official_url
            scraped_date = (row.get("scraped_at") or "").strip()[:10] or "2026-07-05"

            seen_ids.add(slug)
            seen_names.add(nkey)
            cats[cat_id] += 1
            states_count[state or "Central"] += 1
            written += 1

            writer.writerow([
                slug,
                name,
                cat_id,
                dept,
                desc,
                benefits,
                process,
                ";".join(rules),
                "||".join(docs),
                official_url,
                apply_url,
                state,
                scraped_date,
            ])

    size_kb = OUT_GZ.stat().st_size / 1024
    print(f"Wrote {written} schemes (skipped {skipped} dupes/invalid) -> {OUT_GZ} ({size_kb:.1f} KB)")
    print("Categories:", dict(cats.most_common()))
    print("States/UTs covered:", len(states_count), "Central:", states_count["Central"])


if __name__ == "__main__":
    default_csv = (
        Path(sys.argv[1])
        if len(sys.argv) > 1
        else Path(
            r"C:\Users\amanr\.gemini\antigravity\brain\0808288a-c664-4245-9915-3639cd395a73\scratch\smartduketech_schemes.csv"
        )
    )
    main(default_csv)
