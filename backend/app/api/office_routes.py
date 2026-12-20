"""Privacy-safe nearby physical office lookup using OpenStreetMap & India Post PIN geocoding."""

from __future__ import annotations

import asyncio
import math
import re
import time
from typing import Annotated, Any, Literal
from urllib.parse import quote_plus

import httpx
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel

office_router = APIRouter(prefix="/api")

OfficeType = Literal[
    "csc",
    "post_bank",
    "agriculture",
    "health",
    "municipal_panchayat",
    "all",
]

HEADERS = {"User-Agent": "Schemely/2.0 (Indian Citizen Welfare Discovery)"}
OVERPASS_ENDPOINT = "https://overpass-api.de/api/interpreter"

# Ephemeral 5-minute in-memory caches (no DB storage)
_CACHE: dict[tuple[float, float, str], tuple[float, list[dict[str, Any]]]] = {}
_PIN_CACHE: dict[str, tuple[float, tuple[float, float, str, list[str]]]] = {}
_CACHE_TTL_SECONDS = 300
_MAX_CACHE_KEYS = 256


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


def _overpass_clauses(office_type: OfficeType, radius: int, lat: float, lon: float) -> str:
    """Fast indexed Overpass clauses (avoids full-text regex over nwr that times out)."""
    around = f"(around:{radius},{lat:.5f},{lon:.5f})"
    if office_type == "post_bank":
        return f"""
          nwr{around}["amenity"="post_office"];
          nwr{around}["amenity"="bank"];
        """
    if office_type == "health":
        return f"""
          nwr{around}["amenity"="hospital"];
          nwr{around}["amenity"="clinic"];
        """
    if office_type == "agriculture":
        return f"""
          nwr{around}["office"="government"];
          nwr{around}["amenity"="townhall"];
          nwr{around}["amenity"="post_office"];
          nwr{around}["amenity"="bank"];
        """
    if office_type == "municipal_panchayat":
        return f"""
          nwr{around}["office"="government"];
          nwr{around}["amenity"="townhall"];
        """
    if office_type == "csc":
        return f"""
          nwr{around}["office"="government"];
          nwr{around}["amenity"="post_office"];
          nwr{around}["amenity"="townhall"];
          nwr{around}["amenity"="community_centre"];
        """
    # "all"
    return f"""
      nwr{around}["office"="government"];
      nwr{around}["amenity"="townhall"];
      nwr{around}["amenity"="post_office"];
      nwr{around}["amenity"="hospital"];
      nwr{around}["amenity"="bank"];
    """


def _classify_element(tags: dict[str, Any]) -> tuple[str, str]:
    name = (tags.get("name:en") or tags.get("name") or "").strip()
    low = name.lower()
    amenity = (tags.get("amenity") or "").lower()
    office = (tags.get("office") or "").lower()

    if any(k in low for k in ("csc", "common service", "jan seva", "janseva", "e-mitra", "meeseva", "maha e-seva", "e-seva", "lok seva", "digital seva", "kendram")):
        return name or "Common Service Centre (CSC)", "CSC / Digital Seva"
    if "jan aushadhi" in low or "janaushadhi" in low:
        return name or "Jan Aushadhi Kendra", "Jan Aushadhi Kendra"
    if amenity == "post_office":
        return name or "India Post Office", "India Post Office"
    if amenity == "hospital" or amenity == "clinic":
        return name or "Healthcare Centre", "Hospital / Health Centre"
    if amenity == "bank":
        return name or "Bank Branch", "Bank Branch"
    if amenity == "townhall" or any(k in low for k in ("panchayat", "municipal", "nagar", "tehsil", "taluk", "block")):
        return name or "Local Civic / Panchayat Office", "Panchayat / Municipal Office"
    if office == "government" or tags.get("government"):
        return name or "Government Office", "Government Office"
    return name or "Public Service Centre", "Public Centre"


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


async def _nominatim_lookup(client: httpx.AsyncClient, params: dict[str, str]) -> tuple[float, float, str] | None:
    try:
        resp = await client.get(
            "https://nominatim.openstreetmap.org/search",
            params={**params, "countrycodes": "in", "format": "json", "limit": "1"},
            headers=HEADERS,
            timeout=5.0,
        )
        if resp.status_code == 200:
            rows = resp.json()
            if rows:
                top = rows[0]
                parts = [p.strip() for p in str(top.get("display_name") or "").split(",") if p.strip() and p.strip().lower() != "india"]
                return (float(top["lat"]), float(top["lon"]), ", ".join(parts[:3]))
    except Exception:
        return None
    return None


async def _fetch_postalpincode(client: httpx.AsyncClient, pin_clean: str) -> tuple[str | None, str | None, list[dict[str, str]]]:
    try:
        post_resp = await client.get(
            f"https://api.postalpincode.in/pincode/{pin_clean}",
            headers=HEADERS,
            timeout=4.5,
        )
        if post_resp.status_code == 200:
            payload = post_resp.json()
            if payload and payload[0].get("Status") == "Success" and payload[0].get("PostOffice"):
                po_list = payload[0]["PostOffice"]
                po = po_list[0]
                district = (po.get("District") or "").strip()
                state = (po.get("State") or "").strip()
                block = (po.get("Block") or po.get("Name") or "").strip()
                parts = [p for p in (block, district, state) if p and p != "NA"]
                pin_label = f"{', '.join(dict.fromkeys(parts))} ({pin_clean})" if parts else None
                fallback_q = f"{district}, {state}, India" if district and state else None
                branches: list[dict[str, str]] = []
                for b in po_list[:3]:
                    b_name = (b.get("Name") or "").strip()
                    if b_name:
                        branches.append({
                            "name": b_name,
                            "branch_type": (b.get("BranchType") or "Post Office").strip(),
                            "district": district or b.get("District") or "",
                        })
                return pin_label, fallback_q, branches
    except Exception:
        pass
    return None, None, []


async def _resolve_center(
    client: httpx.AsyncClient,
    lat: float | None,
    lon: float | None,
    pin: str | None,
    q: str | None,
) -> tuple[CenterOut, list[dict[str, str]]]:
    if lat is not None and lon is not None:
        return CenterOut(lat=lat, lon=lon, label="Your selected live location"), []

    if pin:
        pin_clean = pin.strip()
        if not re.fullmatch(r"[1-9][0-9]{5}", pin_clean):
            raise HTTPException(422, "Enter a valid 6-digit Indian PIN code.")

        now = time.monotonic()
        cached_pin = _PIN_CACHE.get(pin_clean)
        if cached_pin and (now - cached_pin[0]) < _CACHE_TTL_SECONDS:
            c_lat, c_lon, c_label, c_branches = cached_pin[1]
            return CenterOut(lat=c_lat, lon=c_lon, label=c_label), [
                {"name": name, "branch_type": "Post Office", "district": ""} for name in c_branches
            ]

        (pin_label, fallback_place, branches), geo = await asyncio.gather(
            _fetch_postalpincode(client, pin_clean),
            _nominatim_lookup(client, {"postalcode": pin_clean}),
        )
        if geo is None and fallback_place:
            geo = await _nominatim_lookup(client, {"q": fallback_place})
        if geo is None:
            raise HTTPException(
                404,
                f"Could not locate PIN code {pin_clean}. Try entering your town or district name.",
            )
        final_label = pin_label
        if not final_label:
            geo_clean = (geo[2] or "").strip()
            if geo_clean:
                final_label = geo_clean if pin_clean in geo_clean else f"{geo_clean} ({pin_clean})"
            else:
                final_label = f"PIN {pin_clean}"

        if len(_PIN_CACHE) >= _MAX_CACHE_KEYS:
            _PIN_CACHE.clear()
        _PIN_CACHE[pin_clean] = (now, (geo[0], geo[1], final_label, [b["name"] for b in branches]))
        return CenterOut(lat=geo[0], lon=geo[1], label=final_label), branches

    if q and q.strip():
        clean_q = q.strip()
        geo = await _nominatim_lookup(client, {"q": clean_q})
        if geo is None:
            raise HTTPException(404, f"Could not find location '{clean_q}' in India.")
        return CenterOut(lat=geo[0], lon=geo[1], label=geo[2] or clean_q), []

    raise HTTPException(422, "Provide live coordinates (lat/lon) or an Indian PIN code / town name.")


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
    place_hint: str,
    office_type: OfficeType,
) -> list[dict[str, Any]]:
    city_token = place_hint.split(",")[0].split("(")[0].strip()
    if not city_token or city_token.startswith("Your selected") or city_token.startswith("PIN "):
        city_token = ""

    terms_by_type: dict[OfficeType, list[str]] = {
        "csc": ["post office", "collectorate", "hospital", "bank"],
        "post_bank": ["post office", "state bank", "bank"],
        "agriculture": ["krishi", "collectorate", "bank", "post office"],
        "health": ["hospital", "clinic"],
        "municipal_panchayat": ["collectorate", "tehsil", "municipal", "panchayat"],
        "all": ["hospital", "post office", "bank", "collectorate"],
    }
    terms = terms_by_type.get(office_type, terms_by_type["all"])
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
    valid_keys = {"amenity", "office", "healthcare", "shop", "building"}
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
            if osm_key not in valid_keys or osm_val in {"yes", "house", "residential", "apartments"}:
                continue
            p_lon, p_lat = float(coords[0]), float(coords[1])
            dist = haversine_km(lat, lon, p_lat, p_lon)
            if dist > 22.0:
                continue
            name = (props.get("name") or "").strip()
            if not name:
                continue
            dedupe = (name.lower(), round(p_lat * 1000), round(p_lon * 1000))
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


def _build_fallback_search_links(
    lat: float,
    lon: float,
    office_type: OfficeType,
    pin_branches: list[dict[str, str]] | None = None,
) -> list[SearchLinkOut]:
    coord = f"{lat:.5f},{lon:.5f}"
    pairs = [
        ("Common Service Centre (CSC / Jan Seva)", f"https://www.google.com/maps/search/Common+Service+Centre+Jan+Seva+Kendra/@{coord},14z"),
        ("India Post Office", f"https://www.google.com/maps/search/Post+Office/@{coord},14z"),
        ("Government / Tehsil / Panchayat Office", f"https://www.google.com/maps/search/Government+Tehsil+Panchayat+Office/@{coord},14z"),
        ("Government Hospital / Arogya Kendra", f"https://www.google.com/maps/search/Government+Hospital/@{coord},14z"),
        ("Public Sector Bank Branch", f"https://www.google.com/maps/search/Bank+Branch/@{coord},14z"),
    ]
    if office_type == "post_bank":
        pairs = [pairs[1], pairs[4], pairs[0]]
    elif office_type == "health":
        pairs = [pairs[3], pairs[0], pairs[1]]
    elif office_type == "agriculture":
        pairs = [pairs[0], pairs[2], pairs[1], pairs[4]]
    elif office_type == "municipal_panchayat":
        pairs = [pairs[2], pairs[0], pairs[1]]

    links = [SearchLinkOut(label=label, url=url) for label, url in pairs]
    if pin_branches:
        for b in pin_branches[:2]:
            q_url = f"https://www.google.com/maps/search/?api=1&query={quote_plus(b['name'] + ' Post Office ' + b.get('district', ''))}"
            links.append(SearchLinkOut(label=f"{b['name']} ({b['branch_type']})", url=q_url))
    return links


@office_router.get("/offices/nearby", response_model=NearbyOfficesOut)
async def nearby_offices(
    lat: Annotated[float | None, Query(ge=-90.0, le=90.0)] = None,
    lon: Annotated[float | None, Query(ge=-180.0, le=180.0)] = None,
    pin: Annotated[str | None, Query(max_length=10)] = None,
    q: Annotated[str | None, Query(max_length=120)] = None,
    office_type: OfficeType = "all",
):
    if (lat is None) != (lon is None):
        raise HTTPException(422, "Provide both latitude and longitude together.")
    if lat is None and lon is None and not (pin and pin.strip()) and not (q and q.strip()):
        raise HTTPException(422, "Provide live coordinates, a 6-digit PIN code, or a town name.")

    async with httpx.AsyncClient() as client:
        center, pin_branches = await _resolve_center(client, lat, lon, pin, q)
        places = await _fetch_places_cached(client, center, office_type)

    return NearbyOfficesOut(
        center=center,
        office_type=office_type,
        places=[PlaceOut(**p) for p in places],
        fallback_search_links=_build_fallback_search_links(center.lat, center.lon, office_type, pin_branches),
        source="openstreetmap" if places else "maps-links-fallback",
    )
