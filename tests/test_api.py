from fastapi.testclient import TestClient
from backend.main import app

client = TestClient(app)


def test_health():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_lines_are_simulated():
    response = client.get("/api/lines")
    assert response.status_code == 200
    payload = response.json()
    assert payload["is_simulated"] is True
    assert "1" in [line["id"] for line in payload["data"]]


def test_buses_return_simulated_positions():
    response = client.get("/api/buses")
    assert response.status_code == 200
    payload = response.json()
    assert payload["count"] > 0
    assert payload["is_simulated"] is True
    bus = payload["data"][0]
    assert -27 < bus["latitude"] < -26
    assert -66 < bus["longitude"] < -65
    assert bus["is_simulated"] is True


def test_filter_by_line():
    response = client.get("/api/buses?line=1")
    assert response.status_code == 200
    assert all(bus["line"] == "1" for bus in response.json()["data"])


def test_unknown_line_returns_404():
    response = client.get("/api/buses?line=999")
    assert response.status_code == 404
