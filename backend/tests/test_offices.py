from fastapi.testclient import TestClient

from app.api import office_routes
from app.main import app


def test_haversine_and_overpass_filters_out_hospitals():
    dist = office_routes.haversine_km(25.5878, 83.5783, 25.5978, 83.5883)
    assert 1.0 < dist < 2.0

    parsed = office_routes.parse_overpass_elements(
        [
            {
                "type": "node",
                "id": 101,
                "lat": 25.5900,
                "lon": 83.5800,
                "tags": {
                    "name": "Ghazipur Head Post Office",
                    "amenity": "post_office",
                    "addr:city": "Ghazipur",
                    "addr:postcode": "233001",
                },
            },
            {
                "type": "way",
                "id": 202,
                "center": {"lat": 25.5885, "lon": 83.5790},
                "tags": {
                    "name": "Jan Seva Kendra CSC",
                    "office": "government",
                },
            },
            {
                "type": "node",
                "id": 303,
                "lat": 25.5880,
                "lon": 83.5785,
                "tags": {
                    "name": "District Women Hospital",
                    "amenity": "hospital",
                },
            },
            {
                "type": "node",
                "id": 404,
                "lat": 25.5882,
                "lon": 83.5786,
                "tags": {
                    "name": "District Hospital Blood Bank",
                    "amenity": "bank",
                },
            },
        ],
        25.5878,
        83.5783,
    )
    assert len(parsed) == 2
    names = [p["name"] for p in parsed]
    assert "District Women Hospital" not in names
    assert "District Hospital Blood Bank" not in names
    assert parsed[0]["category_label"] == "CSC / Citizen Seva Kendra"
    assert parsed[1]["category_label"] == "India Post Office"
    assert parsed[0]["distance_km"] <= parsed[1]["distance_km"]
    assert "google.com/maps/dir/" in parsed[0]["directions_url"]


def test_nearby_offices_requires_live_gps_and_returns_govt_offices(monkeypatch):
    office_routes._CACHE.clear()
    office_routes._REVERSE_CACHE.clear()

    async def fake_reverse(_client, lat, lon):
        return "Ghazipur, Uttar Pradesh"

    async def fake_overpass(_client, lat, lon, office_type):
        return [
            {
                "id": "n-1",
                "name": "District Collectorate & Jan Seva CSC",
                "category_label": "CSC / Citizen Seva Kendra",
                "address": "Ghazipur, Uttar Pradesh",
                "lat": 25.589,
                "lon": 83.581,
                "distance_km": 0.3,
                "directions_url": "https://www.google.com/maps/dir/?api=1&destination=25.589000,83.581000",
            }
        ]

    async def fake_photon_empty(_client, lat, lon, area_label, office_type):
        return []

    monkeypatch.setattr(office_routes, "_reverse_geocode_area", fake_reverse)
    monkeypatch.setattr(office_routes, "_fetch_overpass", fake_overpass)
    monkeypatch.setattr(office_routes, "_fetch_photon", fake_photon_empty)

    with TestClient(app) as client:
        missing = client.get("/api/offices/nearby")
        assert missing.status_code == 422

        partial = client.get("/api/offices/nearby?lat=25.5")
        assert partial.status_code == 422

        ok_gps = client.get("/api/offices/nearby?lat=25.5878&lon=83.5783&office_type=csc")
        assert ok_gps.status_code == 200
        assert ok_gps.headers["cache-control"] == "no-store"
        body = ok_gps.json()
        assert body["center"]["label"] == "Ghazipur, Uttar Pradesh"
        assert body["places"][0]["name"] == "District Collectorate & Jan Seva CSC"
        urls = " ".join(link["url"] for link in body["fallback_search_links"])
        assert "Hospital" not in urls
        assert "Common+Service+Centre" in urls


def test_nearby_offices_graceful_govt_fallback_when_osm_empty(monkeypatch):
    office_routes._CACHE.clear()
    office_routes._REVERSE_CACHE.clear()

    async def fake_reverse(_client, lat, lon):
        return "Connaught Place, New Delhi"

    async def fake_overpass_empty(_client, lat, lon, office_type):
        return []

    async def fake_photon_empty(_client, lat, lon, area_label, office_type):
        return []

    monkeypatch.setattr(office_routes, "_reverse_geocode_area", fake_reverse)
    monkeypatch.setattr(office_routes, "_fetch_overpass", fake_overpass_empty)
    monkeypatch.setattr(office_routes, "_fetch_photon", fake_photon_empty)

    with TestClient(app) as client:
        res = client.get("/api/offices/nearby?lat=28.6139&lon=77.2090&office_type=govt_office")
        assert res.status_code == 200
        data = res.json()
        assert data["places"] == []
        assert data["source"] == "maps-links-fallback"
        assert "Tehsil+Block+Collectorate" in data["fallback_search_links"][0]["url"]
        assert all("Hospital" not in l["label"] for l in data["fallback_search_links"])
