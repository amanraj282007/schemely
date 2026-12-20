from collections import Counter
from operator import eq, ge, le

from app.schemas.catalog import Check, EligibilityOut, Match, SchemeSummary, Status

LABELS = {
    "age": "Age", "income": "Annual household income", "occupation": "Occupation",
    "state": "State or union territory", "residence": "Residence", "bpl": "BPL status",
    "farmer": "Farmer status", "landholding": "Landholding", "student": "Current student status",
    "education": "Education level", "disability": "Disability status", "gender": "Gender",
    "social_category": "Social category", "minority": "Minority community status",
    "employment": "Employment status", "marital_status": "Marital status",
    "street_vendor": "Street vendor status", "pregnancy_or_recent_birth": "Pregnancy or recent birth",
    "daughter_under_ten": "Girl child's age and guardian relationship",
}
COMPARISONS = {
    "eq": (eq, "must be"),
    "gte": (ge, "must be at least"),
    "lte": (le, "must be at most"),
    "in": (lambda actual, permitted: actual in permitted, "must be one of"),
}
ORDER = {Status.LIKELY: 0, Status.POSSIBLE: 1, Status.INELIGIBLE: 2}


def display(field, value):
    if isinstance(value, list):
        return ", ".join(display(field, item) for item in value)
    if isinstance(value, bool):
        return "Yes" if value else "No"
    if field == "income":
        return f"INR {value:,}"
    if field == "landholding":
        return f"{value:g} hectares"
    if field == "age":
        return f"{value} years"
    return str(value).replace("_", " ")


def criterion(field, operator, value):
    return f"{LABELS.get(field, field)} {COMPARISONS[operator][1]} {display(field, value)}"


def evaluate(scheme, profile):
    checks = []
    for rule in scheme.rules:
        actual = getattr(profile, rule.field, None)
        requirement = criterion(rule.field, rule.operator, rule.value)
        if actual is None:
            outcome = "missing"
            explanation = f"{requirement}. This information was not provided."
        else:
            passes = COMPARISONS[rule.operator][0](actual, rule.value)
            outcome = "pass" if passes else "fail"
            explanation = f"{requirement}. Your answer: {display(rule.field, actual)}."
        checks.append(Check(field=rule.field, outcome=outcome, explanation=explanation))

    outcomes = {check.outcome for check in checks}
    if "fail" in outcomes:
        status = Status.INELIGIBLE
    elif not checks or "missing" in outcomes:
        status = Status.POSSIBLE
        if not checks:
            checks.append(Check(field="rules", outcome="missing", explanation="Verify scheme-specific rules directly on the official portal."))
    else:
        status = Status.LIKELY
    return Match(scheme=SchemeSummary.model_validate(scheme), status=status, checks=checks)


def _relevance_priority(entry, profile):
    """Rank domain-specific matches (state/occupation/student/farmer/disability) ahead of generic banking schemes."""
    passed_fields = {c.field for c in entry.checks if c.outcome == "pass"}
    specificity = 0
    if "state" in passed_fields:
        specificity += 4
    if passed_fields & {"student", "farmer", "disability", "street_vendor", "pregnancy_or_recent_birth", "daughter_under_ten"}:
        specificity += 3
    if passed_fields & {"occupation", "education", "social_category", "minority", "landholding", "residence"}:
        specificity += 2
    if getattr(profile, "student", None) is True and entry.scheme.category.id in {"education", "employment"}:
        specificity += 3
    if getattr(profile, "farmer", None) is True and entry.scheme.category.id == "agriculture":
        specificity += 3
    if getattr(profile, "disability", None) is True and entry.scheme.category.id == "disability":
        specificity += 3
    if getattr(profile, "occupation", None) == "business" and entry.scheme.category.id == "business":
        specificity += 3
    if entry.scheme.featured:
        specificity += 1
    return -specificity


def rank(schemes, profile, limit: int | None = None):
    evaluated = [evaluate(scheme, profile) for scheme in schemes]
    evaluated.sort(key=lambda entry: (
        ORDER[entry.status],
        sum(check.outcome == "fail" for check in entry.checks),
        _relevance_priority(entry, profile),
        -sum(check.outcome == "pass" for check in entry.checks),
        sum(check.outcome == "missing" for check in entry.checks),
        entry.scheme.name.casefold(),
        entry.scheme.id,
    ))
    counts = Counter(item.status for item in evaluated)
    categories = Counter(item.scheme.category.name for item in evaluated if item.status != Status.INELIGIBLE)
    items = evaluated[:limit] if limit is not None else evaluated
    return EligibilityOut(
        items=items,
        counts={status: counts[status] for status in Status},
        categories=categories,
        total_evaluated=len(evaluated),
        truncated=len(items) < len(evaluated),
    )
