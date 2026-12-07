def test_root(client):
    response = client.get("/")

    assert response.status_code == 200
    assert response.json()["application"] == "FinTrack"


def test_liveness(client):
    response = client.get("/health/live")

    assert response.status_code == 200
    assert response.json()["status"] == "alive"


def test_readiness(client):
    response = client.get("/health/ready")

    assert response.status_code == 200
    assert response.json()["database"] == "connected"


def test_metrics(client):
    response = client.get("/metrics")

    assert response.status_code == 200
    assert "http_requests_total" in response.text