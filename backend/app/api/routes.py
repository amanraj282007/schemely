from typing import Annotated, Literal

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import case, func, or_, select, text
from sqlalchemy.orm import Session, noload

from app.core.db import get_db
from app.core.states import STATES
from app.models.catalog import Category, Scheme
from app.schemas.catalog import CatalogPage, CategoryOut, CategoryStat, EligibilityOut, SchemeDetail, StatsOut
from app.schemas.profile import Profile
from app.services.eligibility import rank

router = APIRouter(prefix="/api")
DB = Annotated[Session, Depends(get_db)]

# Expand common Hindi/Devanagari & transliterated search keywords into English/transliterated terms
SEARCH_SYNONYMS: dict[str, tuple[str, ...]] = {
    "किसान": ("kisan", "farmer", "farming", "agriculture", "shetkari", "rythu"),
    "कृषि": ("agriculture", "farmer", "kisan", "krishi"),
    "छात्रवृत्ति": ("scholarship", "student", "post-matric", "pragati"),
    "छात्र": ("student", "scholarship", "education"),
    "शिक्षा": ("education", "scholarship", "student", "vidya"),
    "महिला": ("women", "woman", "mahila", "girl", "widow", "matru", "ladli", "subhadra", "lakhpati"),
    "आवास": ("housing", "awas", "home", "gramin"),
    "स्वास्थ्य": ("health", "ayushman", "hospital", "medical", "arogya"),
    "पेंशन": ("pension", "senior", "old age", "vaya"),
    "रोजगार": ("employment", "nrega", "skill", "apprenticeship", "kaushal", "career"),
    "व्यवसाय": ("business", "enterprise", "mudra", "msme", "vendor"),
    "व्यापार": ("business", "enterprise", "mudra", "msme"),
    "दिव्यांग": ("disability", "disabled", "divyang", "udid"),
    "बीमा": ("bima", "insurance", "suraksha", "jyoti", "fasal"),
    "बैंक": ("bank", "jan dhan", "savings"),
    "ऋण": ("loan", "credit", "mudra"),
    "गरीब": ("bpl",),
    "आयुष्मान": ("ayushman", "pm-jay"),
    "मुद्रा": ("mudra",),
    "उज्ज्वला": ("ujjwala",),
    "गर्भवती": ("pregnant", "maternity", "matru"),
    "कौशल": ("skill", "kaushal", "daksh"),
}


@router.get("/health")
def health(db: DB):
    db.execute(text("SELECT 1"))
    return {"status": "ok"}


@router.get("/categories", response_model=list[CategoryOut])
def categories(db: DB):
    return db.scalars(select(Category).order_by(Category.name)).all()


@router.get("/states", response_model=list[str])
def states():
    return STATES


@router.get("/stats", response_model=StatsOut)
def catalog_stats(db: DB):
    cat_rows = db.execute(
        select(Category.id, Category.name, func.count(Scheme.id))
        .join(Scheme, Scheme.category_id == Category.id, isouter=True)
        .group_by(Category.id, Category.name)
        .order_by(Category.name)
    ).all()
    categories_out = [
        CategoryStat(id=cid, name=cname, count=cnt) for cid, cname, cnt in cat_rows
    ]
    total = sum(c.count for c in categories_out)
    central = db.scalar(
        select(func.count()).select_from(Scheme).where(Scheme.level == "central")
    ) or 0
    state_rows = db.execute(
        select(Scheme.state, func.count(Scheme.id))
        .where(Scheme.state.is_not(None))
        .group_by(Scheme.state)
    ).all()
    states_map = {st: cnt for st, cnt in state_rows if st}
    return StatsOut(
        total=total,
        central=central,
        state=max(0, total - central),
        categories=categories_out,
        states=states_map,
    )


@router.get("/schemes", response_model=CatalogPage)
def schemes(
    db: DB,
    q: Annotated[str, Query(max_length=150)] = "",
    category: Annotated[str | None, Query(max_length=40)] = None,
    state: Annotated[str | None, Query(max_length=80)] = None,
    include_central: bool = True,
    level: Literal["central", "state"] | None = None,
    featured: bool | None = None,
    sort: Literal["name", "name_desc", "featured"] = "name",
    page: Annotated[int, Query(ge=1, le=10000)] = 1,
    page_size: Annotated[int, Query(ge=1, le=100)] = 12,
):
    filters = []
    if q.strip():
        for raw_word in q.strip().split():
            word = raw_word.lower()
            terms = SEARCH_SYNONYMS.get(raw_word) or SEARCH_SYNONYMS.get(word) or (word,)
            filters.append(
                or_(
                    *(
                        func.lower(column).contains(term, autoescape=True)
                        for term in terms
                        for column in (
                            Scheme.name,
                            Scheme.description,
                            Scheme.benefits,
                            Scheme.department,
                            Scheme.category_id,
                        )
                    )
                )
            )
    if category:
        filters.append(Scheme.category_id == category)
    if state:
        if state not in STATES:
            raise HTTPException(422, "Choose a valid Indian state or union territory")
        filters.append(
            or_(Scheme.state == state, Scheme.state.is_(None))
            if include_central
            else (Scheme.state == state)
        )
    if level:
        filters.append(Scheme.level == level)
    if featured is not None:
        filters.append(Scheme.featured == featured)
    alpha_first = case(
        (func.lower(func.substr(Scheme.name, 1, 1)).between("a", "z"), 0),
        else_=1,
    )
    order = (
        [Scheme.name.desc(), Scheme.id]
        if sort == "name_desc"
        else [alpha_first, func.lower(Scheme.name), Scheme.id]
    )
    if sort == "featured":
        order.insert(0, Scheme.featured.desc())
    if state and include_central:
        order.insert(0, Scheme.state.is_(None))
    total = db.scalar(select(func.count()).select_from(Scheme).where(*filters))
    query = select(Scheme).where(*filters).order_by(*order).offset((page - 1) * page_size).limit(page_size)
    return {"items": db.scalars(query).all(), "total": total, "page": page, "page_size": page_size}


@router.get("/schemes/{scheme_id}", response_model=SchemeDetail)
def scheme(scheme_id: str, db: DB):
    record = db.get(Scheme, scheme_id)
    if record is None:
        raise HTTPException(404, "Scheme not found")
    return record


@router.post("/eligibility/check", response_model=EligibilityOut)
def eligibility(
    profile: Profile,
    db: DB,
    limit: Annotated[int, Query(ge=1, le=5000)] = 150,
):
    schemes_list = db.scalars(
        select(Scheme).options(noload(Scheme.documents), noload(Scheme.sources))
    ).all()
    return rank(schemes_list, profile, limit=limit)
