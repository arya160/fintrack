def test_category_filter(client, auth_headers):
    response = client.get(
        "/api/categories",
        params={"type": "expense"},
        headers=auth_headers,
    )

    assert response.status_code == 200
    assert len(response.json()) == 9

    assert all(
        item["type"] == "expense"
        for item in response.json()
    )


def test_category_crud(client, auth_headers):
    response = client.post(
        "/api/categories",
        headers=auth_headers,
        json={
            "name": "Travel",
            "type": "expense",
        },
    )

    assert response.status_code == 201

    category_id = response.json()["id"]

    response = client.put(
        f"/api/categories/{category_id}",
        headers=auth_headers,
        json={"name": "Vacation"},
    )

    assert response.status_code == 200
    assert response.json()["name"] == "Vacation"

    response = client.delete(
        f"/api/categories/{category_id}",
        headers=auth_headers,
    )

    assert response.status_code == 204

    response = client.get(
        "/api/categories",
        headers=auth_headers,
    )

    assert response.status_code == 200

    assert all(
        item["id"] != category_id
        for item in response.json()
    )


def test_duplicate_category(client, auth_headers):
    data = {
        "name": "Travel",
        "type": "expense",
    }

    response = client.post(
        "/api/categories",
        headers=auth_headers,
        json=data,
    )

    assert response.status_code == 201

    response = client.post(
        "/api/categories",
        headers=auth_headers,
        json=data,
    )

    assert response.status_code == 409


def test_categories_without_authentication(client):
    response = client.get("/api/categories")

    assert response.status_code == 401