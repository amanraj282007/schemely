import csv
import gzip
import json
import re
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))

from app.api.routes import SEARCH_SYNONYMS
from app.core.states import STATES
from app.services.seed import CATALOG, CATEGORY_PROCESS, LAST_VERIFIED_DATE, MYSCHEME_SEED, SCHEME_DOCS, SCHEME_PROCESS, rule_record

TSV_PATH = ROOT / "database" / "seed_data" / "catalog.tsv"
OUT_PATH = ROOT / "frontend" / "lib" / "catalog-fallback.ts"

categories = [{"id": cid, "name": cname} for cid, (cname, _) in sorted(CATALOG.items(), key=lambda item: item[1][0])]
cat_map = {cid: cname for cid, (cname, _) in CATALOG.items()}

schemes = []
covered_states: set[str] = set()
seen_ids: set[str] = set()

with TSV_PATH.open(encoding="utf-8", newline="") as f:
    for row in csv.reader(f, delimiter="|"):
        scheme_id, name, category_id, department, description, rules_str, url, *extras = row
        state, featured = (extras + ["", ""])[:2]
        expressions = ([f"state={state}"] if state else []) + [r for r in rules_str.split(";") if r.strip()]
        rules = [rule_record(expr) for expr in expressions]
        doc_names = SCHEME_DOCS.get(scheme_id) or CATALOG[category_id][1]
        if state:
            covered_states.add(state)
        seen_ids.add(scheme_id)
        schemes.append({
            "id": scheme_id,
            "name": name,
            "description": description,
            "benefits": description,
            "category": {"id": category_id, "name": cat_map[category_id]},
            "level": "state" if state else "central",
            "state": state or None,
            "department": department,
            "featured": featured == "1",
            "demo": False,
            "application_process": SCHEME_PROCESS.get(scheme_id, CATEGORY_PROCESS[category_id]),
            "rules": rules,
            "documents": [{"name": d} for d in doc_names],
            "sources": [{
                "url": url,
                "application_url": url,
                "verification_status": "Official portal · Indicative summary",
                "last_verified": str(LAST_VERIFIED_DATE),
            }],
        })

# Add up to 2 real schemes per uncovered State/UT so offline fallback covers all 36 States & UTs concisely
per_uncovered: Counter[str] = Counter()
if MYSCHEME_SEED.exists():
    with gzip.open(MYSCHEME_SEED, "rt", encoding="utf-8", newline="") as f:
        for row in csv.reader(f, delimiter="|"):
            if not row:
                continue
            slug, name, category_id, dept, desc, benefits, process, rules_str, docs_str, off_url, app_url, state, scraped_at = row
            if not state or state in covered_states or per_uncovered[state] >= 2 or slug in seen_ids:
                continue
            per_uncovered[state] += 1
            seen_ids.add(slug)
            expressions = [f"state={state}"] + [r for r in rules_str.split(";") if r.strip()]
            rules = [rule_record(expr) for expr in expressions]
            doc_list = [d for d in docs_str.split("||") if d.strip()] or CATALOG[category_id][1]
            schemes.append({
                "id": slug,
                "name": name,
                "description": desc,
                "benefits": benefits or desc,
                "category": {"id": category_id, "name": cat_map[category_id]},
                "level": "state",
                "state": state,
                "department": dept,
                "featured": False,
                "demo": False,
                "application_process": process or CATEGORY_PROCESS[category_id],
                "rules": rules,
                "documents": [{"name": d} for d in doc_list],
                "sources": [{
                    "url": off_url,
                    "application_url": app_url or off_url,
                    "verification_status": "myScheme.gov.in · Verify on portal",
                    "last_verified": scraped_at or str(LAST_VERIFIED_DATE),
                }],
            })

cat_counts = Counter(s["category"]["id"] for s in schemes)
state_counts = Counter(s["state"] for s in schemes if s["state"])
central_count = sum(1 for s in schemes if s["level"] == "central")
fallback_stats = {
    "total": len(schemes),
    "central": central_count,
    "state": len(schemes) - central_count,
    "categories": [{"id": c["id"], "name": c["name"], "count": cat_counts[c["id"]]} for c in categories],
    "states": dict(sorted(state_counts.items())),
}

ts_content = f'''import type {{ Category, Detail, Match, Page, Results, Scheme, Stats, Status }} from "@/lib/api";

export const FALLBACK_CATEGORIES: Category[] = {json.dumps(categories, ensure_ascii=False, indent=2)};

export const FALLBACK_STATES: string[] = {json.dumps(STATES, ensure_ascii=False, indent=2)};

const FALLBACK_SEARCH_SYNONYMS: Record<string, string[]> = {json.dumps({k: list(v) for k, v in SEARCH_SYNONYMS.items()}, ensure_ascii=False)};

export const FALLBACK_SCHEMES: Detail[] = {json.dumps(schemes, ensure_ascii=False, indent=2)};

export const FALLBACK_STATS: Stats = {json.dumps(fallback_stats, ensure_ascii=False, indent=2)};

export function toSchemeSummary(detail: Detail): Scheme {{
  const {{ application_process: _ap, rules: _r, documents: _d, sources: _s, ...summary }} = detail;
  return summary;
}}

export function getFallbackListing(params: {{
  q?: string;
  category?: string;
  state?: string;
  include_central?: boolean;
  level?: string;
  featured?: boolean;
  sort?: string;
  page?: number;
  page_size?: number;
}}): Page {{
  let filtered = FALLBACK_SCHEMES.slice();
  const q = (params.q || "").trim().toLowerCase();
  if (q) {{
    const rawWords = (params.q || "").trim().split(/\\s+/).filter(Boolean);
    filtered = filtered.filter((s) => {{
      const haystack = [s.name, s.description, s.benefits, s.department, s.category.id]
        .join(" ")
        .toLowerCase();
      return rawWords.every((rw) => {{
        const w = rw.toLowerCase();
        const terms = FALLBACK_SEARCH_SYNONYMS[rw] || FALLBACK_SEARCH_SYNONYMS[w] || [w];
        return terms.some((term) => haystack.includes(term));
      }});
    }});
  }}
  if (params.category) {{
    filtered = filtered.filter((s) => s.category.id === params.category);
  }}
  if (params.state) {{
    const includeCentral = params.include_central !== false;
    filtered = filtered.filter((s) =>
      includeCentral ? s.state === params.state || s.state === null : s.state === params.state
    );
  }}
  if (params.level) {{
    filtered = filtered.filter((s) => s.level === params.level);
  }}
  if (params.featured !== undefined) {{
    filtered = filtered.filter((s) => s.featured === params.featured);
  }}

  const sort = params.sort || "featured";
  const startsAlpha = (name: string) => /^[a-zA-Z]/.test(name.trim());
  filtered.sort((a, b) => {{
    if (sort === "featured" && a.featured !== b.featured) {{
      return a.featured ? -1 : 1;
    }}
    if (params.state && (a.state === params.state) !== (b.state === params.state)) {{
      return a.state === params.state ? -1 : 1;
    }}
    if (sort === "name_desc") {{
      return b.name.localeCompare(a.name) || a.id.localeCompare(b.id);
    }}
    const aAlpha = startsAlpha(a.name);
    const bAlpha = startsAlpha(b.name);
    if (aAlpha !== bAlpha) return aAlpha ? -1 : 1;
    return a.name.localeCompare(b.name) || a.id.localeCompare(b.id);
  }});

  const pageSize = Math.max(1, Math.min(200, params.page_size || 12));
  const total = filtered.length;
  const page = Math.max(1, params.page || 1);
  const start = (page - 1) * pageSize;
  const items = filtered.slice(start, start + pageSize).map(toSchemeSummary);
  return {{ items, total, page, page_size: pageSize }};
}}

export function getFallbackDetail(id: string): Detail | undefined {{
  return FALLBACK_SCHEMES.find((s) => s.id === id);
}}

const RULE_LABELS: Record<string, string> = {{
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
}};

function formatRuleValue(field: string, value: unknown): string {{
  if (Array.isArray(value)) return value.map((v) => formatRuleValue(field, v)).join(", ");
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (field === "income" && typeof value === "number") return `INR ${{value.toLocaleString("en-US")}}`;
  if (field === "landholding" && typeof value === "number") return `${{value}} hectares`;
  if (field === "age" && typeof value === "number") return `${{value}} years`;
  return String(value).replaceAll("_", " ");
}}

export function evaluateFallbackEligibility(profile: Record<string, unknown>): Results {{
  const matches: Match[] = FALLBACK_SCHEMES.map((scheme) => {{
    const checks = scheme.rules.map((rule) => {{
      const actual = profile[rule.field];
      const opWord =
        rule.operator === "eq"
          ? "must be"
          : rule.operator === "gte"
            ? "must be at least"
            : rule.operator === "lte"
              ? "must be at most"
              : "must be one of";
      const req = `${{RULE_LABELS[rule.field] || rule.field}} ${{opWord}} ${{formatRuleValue(rule.field, rule.value)}}`;
      if (actual === undefined || actual === null || actual === "") {{
        return {{
          field: rule.field,
          outcome: "missing" as const,
          explanation: `${{req}}. This information was not provided.`,
        }};
      }}
      let passes = false;
      if (rule.operator === "eq") passes = actual === rule.value;
      else if (rule.operator === "gte") passes = Number(actual) >= Number(rule.value);
      else if (rule.operator === "lte") passes = Number(actual) <= Number(rule.value);
      else if (rule.operator === "in" && Array.isArray(rule.value)) passes = rule.value.includes(String(actual));
      return {{
        field: rule.field,
        outcome: (passes ? "pass" : "fail") as "pass" | "fail",
        explanation: `${{req}}. Your answer: ${{formatRuleValue(rule.field, actual)}}.`,
      }};
    }});

    const outcomes = new Set(checks.map((c) => c.outcome));
    let status: Status = "likely";
    if (outcomes.has("fail")) status = "ineligible";
    else if (checks.length === 0 || outcomes.has("missing")) status = "possible";

    return {{ scheme: toSchemeSummary(scheme), status, checks }};
  }});

  const order: Record<Status, number> = {{ likely: 0, possible: 1, ineligible: 2 }};
  matches.sort((a, b) => {{
    if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
    const missDiff =
      a.checks.filter((c) => c.outcome === "missing").length -
      b.checks.filter((c) => c.outcome === "missing").length;
    if (missDiff !== 0) return missDiff;
    const score = (m: Match) => {{
      const passed = new Set(m.checks.filter((c) => c.outcome === "pass").map((c) => c.field));
      let s = 0;
      if (passed.has("state")) s += 4;
      for (const f of ["student", "farmer", "disability", "street_vendor", "pregnancy_or_recent_birth", "daughter_under_ten"]) {{
        if (passed.has(f)) {{ s += 3; break; }}
      }}
      if (profile.student === true && (m.scheme.category.id === "education" || m.scheme.category.id === "employment")) s += 3;
      if (profile.farmer === true && m.scheme.category.id === "agriculture") s += 3;
      if (profile.disability === true && m.scheme.category.id === "disability") s += 3;
      if (profile.occupation === "business" && m.scheme.category.id === "business") s += 3;
      if (m.scheme.featured) s += 1;
      return -s;
    }};
    const sDiff = score(a) - score(b);
    if (sDiff !== 0) return sDiff;
    return a.scheme.name.localeCompare(b.scheme.name);
  }});

  const counts: Record<Status, number> = {{ likely: 0, possible: 0, ineligible: 0 }};
  const categories: Record<string, number> = {{}};
  for (const m of matches) {{
    counts[m.status] += 1;
    categories[m.scheme.category.name] = (categories[m.scheme.category.name] || 0) + 1;
  }}

  return {{ items: matches, counts, categories }};
}}
'''

OUT_PATH.write_text(ts_content, encoding="utf-8")
print(f"Wrote {len(schemes)} schemes to {OUT_PATH}")
