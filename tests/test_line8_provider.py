from fastapi.testclient import TestClient

from backend.main import app

client = TestClient(app)


def test_line8_has_two_declared_branches():
    response = client.get("/api/buses?line=8")
    assert response.status_code == 200
    payload = response.json()
    assert payload["source"] == "red_bus"
    assert payload["is_simulated"] is False
    # Sin URL configurada, la API no inventa colectivos.
    assert payload["status"] in {"not_configured", "connected", "no_positions", "source_error"}


def test_line8_rejects_unknown_branch():
    response = client.get("/api/buses?line=8&branch=ramal_inexistente")
    assert response.status_code == 400


def test_line8_known_branches_are_accepted():
    for branch in ("el_bosque", "san_cayetano"):
        response = client.get(f"/api/buses?line=8&branch={branch}")
        assert response.status_code == 200
        assert response.json()["source"] == "red_bus"
