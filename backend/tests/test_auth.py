from sqlalchemy import select

from app.models.user import User


def test_register(client, db):
    response = client.post(
        "/api/auth/register",
        json={
            "email": "new@fintrack.com",
            "password": "TestPassword123!",
        },
    )

    assert response.status_code == 201
    assert response.json()["email"] == "new@fintrack.com"
    assert "password_hash" not in response.json()

    user = db.scalar(
        select(User).where(
            User.email == "new@fintrack.com"
        )
    )

    assert user is not None
    assert user.password_hash.startswith("$argon2id$")


def test_duplicate_registration(client, auth_headers):
    response = client.post(
        "/api/auth/register",
        json={
            "email": "test@fintrack.com",
            "password": "TestPassword123!",
        },
    )

    assert response.status_code == 409


def test_short_password(client):
    response = client.post(
        "/api/auth/register",
        json={
            "email": "invalid@fintrack.com",
            "password": "123",
        },
    )

    assert response.status_code == 422


def test_login(client, auth_headers):
    response = client.post(
        "/api/auth/login",
        data={
            "username": "test@fintrack.com",
            "password": "TestPassword123!",
        },
    )

    assert response.status_code == 200
    assert response.json()["token_type"] == "bearer"
    assert response.json()["access_token"]


def test_invalid_password(client, auth_headers):
    response = client.post(
        "/api/auth/login",
        data={
            "username": "test@fintrack.com",
            "password": "wrong-password",
        },
    )

    assert response.status_code == 401


def test_authenticated_profile(client, auth_headers):
    response = client.get(
        "/api/auth/me",
        headers=auth_headers,
    )

    assert response.status_code == 200
    assert response.json()["email"] == "test@fintrack.com"


def test_unauthenticated_profile(client):
    response = client.get("/api/auth/me")

    assert response.status_code == 401


def test_invalid_token(client):
    response = client.get(
        "/api/auth/me",
        headers={"Authorization": "Bearer invalid-token"},
    )

    assert response.status_code == 401


def test_default_categories(client, auth_headers):
    response = client.get(
        "/api/categories",
        headers=auth_headers,
    )

    assert response.status_code == 200

    categories = response.json()

    assert len(categories) == 13

    assert sum(
        item["type"] == "income"
        for item in categories
    ) == 4

    assert sum(
        item["type"] == "expense"
        for item in categories
    ) == 9