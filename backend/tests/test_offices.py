import httpx
from fastapi.testclient import TestClient

from app.api import office_routes
from app.main import app


def test_haversine_and_overpass_parsing():
    # Distance from Ghazipur to nearby point should be small positive km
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
        ],
        25.5878,
        83.5783,
    )
    assert len(parsed) == 2
    assert parsed[0]["category_label"] == "CSC / Digital Seva"
    assert parsed[1]["category_label"] == "India Post Office"
    assert parsed[0]["distance_km"] <= parsed[1]["distance_km"]
    assert "google.com/maps/dir/" in parsed[0]["directions_url"]


def test_nearby_offices_validation_and_pin_flow(monkeypatch):
    office_routes._CACHE.clear()
    office_routes._PIN_CACHE.clear()

    async def fake_resolve(_client, lat, lon, pin, q):
        if pin == "233001":
            return (
                office_routes.CenterOut(
                    lat=25.5878,
                    lon=83.5783,
                    label="Ghazipur, Uttar Pradesh (233001)",
                ),
                [{"name": "Ghazipur City", "branch_type": "Sub Post Office", "district": "Ghazipur"}],
            )
        return office_routes.CenterOut(lat=lat, lon=lon, label="Your selected live location"), []

    async def fake_overpass(_client, lat, lon, office_type):
        return [
            {
                "id": "n-1",
                "name": "District Collectorate & CSC",
                "category_label": "CSC / Digital Seva",
                "address": "Ghazipur, Uttar Pradesh",
                "lat": 25.589,
                "lon": 83.581,
                "distance_km": 0.3,
                "directions_url": "https://www.google.com/maps/dir/?api=1&destination=25.589000,83.581000",
            }
        ]

    async def fake_photon_empty(_client, lat, lon, place_hint, office_type):
        return []

    monkeypatch.setattr(office_routes, "_resolve_center", fake_resolve)
    monkeypatch.setattr(office_routes, "_fetch_overpass", fake_overpass)
    monkeypatch.setattr(office_routes, "_fetch_photon", fake_photon_empty)

    with TestClient(app) as client:
        bad = client.get("/api/offices/nearby")
        assert bad.status_code == 422

        partial = client.get("/api/offices/nearby?lat=25.5")
        assert partial.status_code == 422

        ok_pin = client.get("/api/offices/nearby?pin=233001&office_type=csc")
        assert ok_pin.status_code == 200
        assert ok_pin.headers["cache-control"] == "no-store"
        body = ok_pin.json()
        assert body["center"]["label"] == "Ghazipur, Uttar Pradesh (233001)"
        assert body["places"][0]["name"] == "District Collectorate & CSC"
        assert len(body["fallback_search_links"]) >= 3


def test_nearby_offices_graceful_fallback_when_overpass_empty(monkeypatch):
    office_routes._CACHE.clear()

    async def fake_overpass_empty(_client, lat, lon, office_type):
        return []

    async def fake_photon_empty(_client, lat, lon, place_hint, office_type):
        return []

    monkeypatch.setattr(office_routes, "_fetch_overpass", fake_overpass_empty)
    monkeypatch.setattr(office_routes, "_fetch_photon", fake_photon_empty)

    with TestClient(app) as client:
        res = client.get("/api/offices/nearby?lat=28.6139&lon=77.2090&office_type=health")
        assert res.status_code == 200
        data = res.json()
        assert data["places"] == []
        assert data["source"] == "maps-links-fallback"
        assert "Government+Hospital" in data["fallback_search_links"][0]["url"]
