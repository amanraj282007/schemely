"""Privacy-safe nearby physical govt application office lookup using live GPS coordinates."""

from __future__ import annotations

import asyncio
import math
import time
from typing import Annotated, Any, Literal

import httpx
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel

office_router = APIRouter(prefix="/api")

OfficeType = Literal[
    "apply_office",
    "csc",
    "govt_office",
    "post_bank",
]

HEADERS = {"User-Agent": "Schemely/2.0 (Indian Citizen Welfare Discovery)"}
OVERPASS_ENDPOINT = "https://overpass-api.de/api/interpreter"

# Ephemeral 5-minute in-memory caches keyed on ~1.1km rounded grid (never written to DB)
_CACHE: dict[tuple[float, float, str], tuple[float, list[dict[str, Any]]]] = {}
_REVERSE_CACHE: dict[tuple[float, float], tuple[float, str]] = {}
_CACHE_TTL_SECONDS = 300
_MAX_CACHE_KEYS = 256

# Strict exclusion list so hospitals, blood banks, schools, shops, etc. never appear as govt application offices
_EXCLUDED_TERMS = (
    "hospital",
    "clinic",
    "blood bank",
    "pharmacy",
    "medical",
    "chemist",
    "pathology",
    "diagnostic",
    "nursing home",
    "dispensary",
    "doctor",
    "dental",
    "veterinary",
    "school",
    "college",
    "university",
    "academy",
    "coaching",
    "hostel",
    "hotel",
    "restaurant",
    "cafe",
    "dhaba",
    "temple",
    "mandir",
    "mosque",
    "masjid",
    "church",
    "gurudwara",
    "cinema",
    "theatre",
    "mall",
    "petrol",
    "fuel",
    "police",
)

_EXCLUDED_AMENITIES = {
    "hospital",
    "clinic",
    "doctors",
    "dentist",
    "pharmacy",
    "veterinary",
    "school",
    "college",
    "university",
    "kindergarten",
    "fuel",
    "restaurant",
    "cafe",
    "fast_food",
    "place_of_worship",
    "police",
    "cinema",
    "marketplace",
}


class CenterOut(BaseModel):
    lat: float
    lon: float
    label: str


class PlaceOut(BaseModel):
    id: str
    name: str
    category_label: str
    address: str
    lat: float
    lon: float
    distance_km: float
    directions_url: str


class SearchLinkOut(BaseModel):
    label: str
    url: str


class NearbyOfficesOut(BaseModel):
    center: CenterOut
    office_type: OfficeType
    places: list[PlaceOut]
    fallback_search_links: list[SearchLinkOut]
    source: str


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return round(2 * r * math.atan2(math.sqrt(a), math.sqrt(1 - a)), 2)


def is_valid_application_office(name: str, osm_key: str = "", osm_val: str = "", extra_text: str = "") -> bool:
    """Return True only for civic/govt application desks, CSCs, post offices, and banks."""
    combined = f"{name} {extra_text}".lower()
    if any(bad in combined for bad in _EXCLUDED_TERMS):
        return False
    val_low = osm_val.lower()
    if val_low in _EXCLUDED_AMENITIES:
        return False
    key_low = osm_key.lower()
    if key_low == "healthcare":
        return False
    return True


def _overpass_clauses(office_type: OfficeType, radius: int, lat: float, lon: float) -> str:
    """Fast indexed Overpass clauses strictly for physical application offices."""
    around = f"(around:{radius},{lat:.5f},{lon:.5f})"
    if office_type == "post_bank":
        return f"""
          nwr{around}["amenity"="post_office"];
          nwr{around}["amenity"="bank"];
        """
    if office_type == "govt_office":
        return f"""
          nwr{around}["office"="government"];
          nwr{around}["amenity"="townhall"];
          nwr{around}["amenity"="public_building"];
        """
    if office_type == "csc":
        return f"""
          nwr{around}["office"="government"];
          nwr{around}["amenity"="townhall"];
          nwr{around}["amenity"="post_office"];
          nwr{around}["amenity"="community_centre"];
        """
    # "apply_office" (all official physical application centres)
    return f"""
      nwr{around}["office"="government"];
      nwr{around}["amenity"="townhall"];
      nwr{around}["amenity"="public_building"];
      nwr{around}["amenity"="post_office"];
      nwr{around}["amenity"="bank"];
    """


def _classify_element(tags: dict[str, Any]) -> tuple[str, str]:
    name = (tags.get("name:en") or tags.get("name") or "").strip()
    low = name.lower()
    amenity = (tags.get("amenity") or "").lower()
    office = (tags.get("office") or "").lower()

    if any(k in low for k in (
        "csc", "common service", "jan seva", "janseva", "e-mitra",
        "meeseva", "maha e-seva", "e-seva", "lok seva", "digital seva",
        "citizen service", "kendram", "suvidha", "e-district", "edistrict",
    )):
        return name or "Common Service Centre (CSC)", "CSC / Citizen Seva Kendra"
    if amenity == "post_office":
        return name or "India Post Office", "India Post Office"
    if amenity == "bank":
        return name or "Public Bank Branch", "Bank Branch"
    if amenity in ("townhall", "public_building") or any(k in low for k in (
        "panchayat", "municipal", "nagar", "tehsil", "taluk", "block",
        "collectorate", "collector", "magistrate", "sdm", "bdo", "secretariat",
    )):
        return name or "Tehsil / Municipal / Panchayat Office", "Govt / Civic Office"
    if office == "government" or tags.get("government"):
        return name or "Government Application Office", "Government Office"
    if amenity == "community_centre":
        return name or "Citizen Facilitation Centre", "Citizen Centre"
    return name or "Government Service Centre", "Government Office"


def _format_address(tags: dict[str, Any]) -> str:
    parts = [
        tags.get("addr:street"),
        tags.get("addr:suburb") or tags.get("addr:locality"),
        tags.get("addr:city") or tags.get("addr:district"),
        tags.get("addr:state"),
        tags.get("addr:postcode"),
    ]
    cleaned = [str(p).strip() for p in parts if p and str(p).strip()]
    return ", ".join(dict.fromkeys(cleaned))


def parse_overpass_elements(
    elements: list[dict[str, Any]],
    center_lat: float,
    center_lon: float,
) -> list[dict[str, Any]]:
    places: list[dict[str, Any]] = []
    seen: set[tuple[str, int, int]] = set()
    for el in elements:
        tags = el.get("tags") or {}
        if not tags:
            continue
        el_lat = el.get("lat") if "lat" in el else (el.get("center") or {}).get("lat")
        el_lon = el.get("lon") if "lon" in el else (el.get("center") or {}).get("lon")
        if el_lat is None or el_lon is None:
            continue
        raw_name = (tags.get("name:en") or tags.get("name") or "").strip()
        amenity = str(tags.get("amenity") or "")
        office = str(tags.get("office") or "")
        if not is_valid_application_office(
            raw_name,
            osm_key="amenity" if amenity else ("office" if office else ""),
            osm_val=amenity or office,
            extra_text=str(tags.get("healthcare") or ""),
        ):
            continue
        p_lat = float(el_lat)
        p_lon = float(el_lon)
        name, cat_label = _classify_element(tags)
        dedupe_key = (name.lower(), round(p_lat * 1000), round(p_lon * 1000))
        if dedupe_key in seen:
            continue
        seen.add(dedupe_key)
        dist = haversine_km(center_lat, center_lon, p_lat, p_lon)
        places.append({
            "id": f"{el.get('type', 'n')}-{el.get('id', len(places))}",
            "name": name,
            "category_label": cat_label,
            "address": _format_address(tags),
            "lat": p_lat,
            "lon": p_lon,
            "distance_km": dist,
            "directions_url": f"https://www.google.com/maps/dir/?api=1&destination={p_lat:.6f},{p_lon:.6f}",
        })
    places.sort(key=lambda item: (item["distance_km"], item["name"].casefold()))
    return places[:12]


async def _reverse_geocode_area(client: httpx.AsyncClient, lat: float, lon: float) -> str:
    now = time.monotonic()
    rkey = (round(lat, 2), round(lon, 2))
    cached = _REVERSE_CACHE.get(rkey)
    if cached and (now - cached[0]) < _CACHE_TTL_SECONDS:
        return cached[1]
    try:
        resp = await client.get(
            "https://nominatim.openstreetmap.org/reverse",
            params={"lat": f"{lat:.5f}", "lon": f"{lon:.5f}", "format": "json", "zoom": "12"},
            headers=HEADERS,
            timeout=3.5,
        )
        if resp.status_code == 200:
            data = resp.json()
            addr = data.get("address") or {}
            parts = [
                addr.get("city") or addr.get("town") or addr.get("village") or addr.get("suburb"),
                addr.get("state_district") or addr.get("county"),
                addr.get("state"),
            ]
            label = ", ".join(dict.fromkeys(str(p).strip() for p in parts if p and str(p).strip()))
            if label:
                if len(_REVERSE_CACHE) >= _MAX_CACHE_KEYS:
                    _REVERSE_CACHE.clear()
                _REVERSE_CACHE[rkey] = (now, label)
                return label
    except Exception:
        pass
    return "Your Live GPS Location"


async def _fetch_overpass(
    client: httpx.AsyncClient,
    lat: float,
    lon: float,
    office_type: OfficeType,
) -> list[dict[str, Any]]:
    query = f"[out:json][timeout:4];(\n{_overpass_clauses(office_type, 8500, lat, lon)}\n);out center 20;"
    try:
        resp = await client.post(
            OVERPASS_ENDPOINT,
            data={"data": query},
            headers=HEADERS,
            timeout=4.5,
        )
        if resp.status_code == 200:
            data = resp.json()
            return parse_overpass_elements(data.get("elements") or [], lat, lon)
    except Exception:
        return []
    return []


async def _fetch_photon(
    client: httpx.AsyncClient,
    lat: float,
    lon: float,
    area_label: str,
    office_type: OfficeType,
) -> list[dict[str, Any]]:
    city_token = area_label.split(",")[0].strip()
    if not city_token or city_token.startswith("Your Live"):
        city_token = ""

    terms_by_type: dict[OfficeType, list[str]] = {
        "apply_office": ["collectorate", "tehsil", "post office", "jan seva"],
        "csc": ["jan seva", "csc", "collectorate", "post office"],
        "govt_office": ["collectorate", "tehsil", "panchayat", "municipal"],
        "post_bank": ["post office", "state bank", "bank"],
    }
    terms = terms_by_type.get(office_type, terms_by_type["apply_office"])
    bbox = f"{lon - 0.14:.4f},{lat - 0.14:.4f},{lon + 0.14:.4f},{lat + 0.14:.4f}"

    async def _one(term: str) -> list[dict[str, Any]]:
        q_str = f"{city_token} {term}".strip() if city_token else term
        try:
            r = await client.get(
                "https://photon.komoot.io/api/",
                params={"q": q_str, "lat": f"{lat:.4f}", "lon": f"{lon:.4f}", "bbox": bbox, "limit": "5"},
                headers=HEADERS,
                timeout=3.5,
            )
            if r.status_code == 200:
                return r.json().get("features") or []
        except Exception:
            pass
        return []

    batches = await asyncio.gather(*(_one(t) for t in terms[:3]))
    valid_keys = {"amenity", "office", "building"}
    valid_vals = {
        "government", "townhall", "public_building", "post_office",
        "bank", "community_centre", "administrative", "civic",
    }
    out: list[dict[str, Any]] = []
    seen: set[tuple[str, int, int]] = set()
    for feats in batches:
        for feat in feats:
            props = feat.get("properties") or {}
            geom = feat.get("geometry") or {}
            coords = geom.get("coordinates") or []
            if len(coords) < 2:
                continue
            osm_key = (props.get("osm_key") or "").lower()
            osm_val = (props.get("osm_value") or "").lower()
            name = (props.get("name") or "").strip()
            if not name or osm_key not in valid_keys:
                continue
            if not is_valid_application_office(name, osm_key, osm_val):
                continue
            # Require either matching civic osm_value or explicit govt/CSC/post/bank keywords in name
            name_low = name.lower()
            has_office_keyword = any(k in name_low for k in (
                "office", "collectorate", "tehsil", "taluk", "block", "panchayat",
                "municipal", "nagar", "post office", "dak", "csc", "jan seva",
                "seva kendra", "bank", "secretariat", "bhavan", "kendra",
            ))
            if osm_val not in valid_vals and not has_office_keyword:
                continue

            p_lon, p_lat = float(coords[0]), float(coords[1])
            dist = haversine_km(lat, lon, p_lat, p_lon)
            if dist > 22.0:
                continue
            dedupe = (name_low, round(p_lat * 1000), round(p_lon * 1000))
            if dedupe in seen:
                continue
            seen.add(dedupe)
            tags = {
                "name": name,
                "amenity": osm_val if osm_key == "amenity" else "",
                "office": osm_val if osm_key == "office" else "",
            }
            _, cat_label = _classify_element(tags)
            addr_parts = [props.get("street"), props.get("district") or props.get("city"), props.get("state"), props.get("postcode")]
            address = ", ".join(dict.fromkeys(str(x).strip() for x in addr_parts if x and str(x).strip()))
            out.append({
                "id": f"ph-{props.get('osm_id', len(out))}",
                "name": name,
                "category_label": cat_label,
                "address": address,
                "lat": p_lat,
                "lon": p_lon,
                "distance_km": dist,
                "directions_url": f"https://www.google.com/maps/dir/?api=1&destination={p_lat:.6f},{p_lon:.6f}",
            })
    return out


async def _fetch_places_cached(
    client: httpx.AsyncClient,
    center: CenterOut,
    office_type: OfficeType,
) -> list[dict[str, Any]]:
    now = time.monotonic()
    cache_key = (round(center.lat, 2), round(center.lon, 2), office_type)
    cached = _CACHE.get(cache_key)
    if cached and (now - cached[0]) < _CACHE_TTL_SECONDS:
        return cached[1]

    if len(_CACHE) >= _MAX_CACHE_KEYS:
        stale = [k for k, (ts, _) in _CACHE.items() if (now - ts) >= _CACHE_TTL_SECONDS]
        for k in stale:
            _CACHE.pop(k, None)
        if len(_CACHE) >= _MAX_CACHE_KEYS:
            _CACHE.clear()

    overpass_places, photon_places = await asyncio.gather(
        _fetch_overpass(client, center.lat, center.lon, office_type),
        _fetch_photon(client, center.lat, center.lon, center.label, office_type),
    )

    merged: list[dict[str, Any]] = []
    seen: set[tuple[str, int, int]] = set()
    for item in [*overpass_places, *photon_places]:
        dedupe = (item["name"].lower(), round(item["lat"] * 1000), round(item["lon"] * 1000))
        if dedupe in seen:
            continue
        seen.add(dedupe)
        merged.append(item)

    merged.sort(key=lambda item: (item["distance_km"], item["name"].casefold()))
    result = merged[:12]
    if result:
        _CACHE[cache_key] = (now, result)
    return result


def _build_fallback_search_links(lat: float, lon: float, office_type: OfficeType) -> list[SearchLinkOut]:
    coord = f"{lat:.5f},{lon:.5f}"
    pairs = [
        ("Common Service Centre (CSC / Jan Seva Kendra)", f"https://www.google.com/maps/search/Common+Service+Centre+Jan+Seva+Kendra/@{coord},14z"),
        ("Collectorate / Tehsil / Block Office", f"https://www.google.com/maps/search/Tehsil+Block+Collectorate+Government+Office/@{coord},14z"),
        ("Gram Panchayat / Municipal Citizen Office", f"https://www.google.com/maps/search/Gram+Panchayat+Municipal+Office/@{coord},14z"),
        ("India Post Office (Citizen & DBT Services)", f"https://www.google.com/maps/search/India+Post+Office/@{coord},14z"),
        ("Public Sector Bank Branch (DBT / KYC)", f"https://www.google.com/maps/search/Public+Sector+Bank+Branch/@{coord},14z"),
    ]
    if office_type == "csc":
        ordered = [pairs[0], pairs[1], pairs[2], pairs[3]]
    elif office_type == "govt_office":
        ordered = [pairs[1], pairs[2], pairs[0]]
    elif office_type == "post_bank":
        ordered = [pairs[3], pairs[4], pairs[0]]
    else:
        ordered = pairs
    return [SearchLinkOut(label=label, url=url) for label, url in ordered]


@office_router.get("/offices/nearby", response_model=NearbyOfficesOut)
async def nearby_offices(
    lat: Annotated[float | None, Query(ge=-90.0, le=90.0)] = None,
    lon: Annotated[float | None, Query(ge=-180.0, le=180.0)] = None,
    office_type: OfficeType = "apply_office",
):
    if lat is None or lon is None:
        raise HTTPException(422, "Turn on live location so we can find nearby government application offices.")

    async with httpx.AsyncClient() as client:
        area_label = await _reverse_geocode_area(client, lat, lon)
        center = CenterOut(lat=lat, lon=lon, label=area_label)
        places = await _fetch_places_cached(client, center, office_type)

    return NearbyOfficesOut(
        center=center,
        office_type=office_type,
        places=[PlaceOut(**p) for p in places],
        fallback_search_links=_build_fallback_search_links(center.lat, center.lon, office_type),
        source="openstreetmap" if places else "maps-links-fallback",
    )
