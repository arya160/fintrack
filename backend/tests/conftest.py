import os
from pathlib import Path

import pytest
from dotenv import dotenv_values
from fastapi.testclient import TestClient
from sqlalchemy import make_url
from sqlalchemy.orm import Session


# Load configuration without importing the application.
PROJECT_ROOT = Path(__file__).resolve().parents[2]

env_values = dotenv_values(PROJECT_ROOT / ".env")

database_url = (
    os.environ.get("TEST_DATABASE_URL")
    or os.environ.get("DATABASE_URL")
    or env_values.get("DATABASE_URL")
)

if not database_url:
    raise RuntimeError("Database URL is not configured")


# Configure the test database before importing the application.
test_url = make_url(database_url).set(
    database="fintrack_test"
)

os.environ["DATABASE_URL"] = test_url.render_as_string(
    hide_password=False
)

os.environ["JWT_SECRET_KEY"] = (
    "fintrack-automated-testing-secret-key"
)


from app.db.base import Base  # noqa: E402
from app.db.session import engine, get_db  # noqa: E402
import app.models  # noqa: E402, F401
from app.main import app  # noqa: E402


@pytest.fixture(scope="session", autouse=True)
def prepare_database():
    if engine.url.database != "fintrack_test":
        raise RuntimeError(
            "Tests must use fintrack_test database"
        )

    Base.metadata.create_all(bind=engine)

    yield

    Base.metadata.drop_all(bind=engine)
    engine.dispose()


@pytest.fixture
def db():
    with engine.connect() as connection:
        transaction = connection.begin()

        session = Session(
            bind=connection,
            join_transaction_mode="create_savepoint",
        )

        try:
            yield session
        finally:
            session.close()

            if transaction.is_active:
                transaction.rollback()


@pytest.fixture
def client(db):
    def override_get_db():
        yield db

    app.dependency_overrides[get_db] = override_get_db

    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.clear()


@pytest.fixture
def auth_headers(client):
    registration = client.post(
        "/api/auth/register",
        json={
            "email": "test@fintrack.com",
            "password": "TestPassword123!",
        },
    )

    assert registration.status_code == 201

    login = client.post(
        "/api/auth/login",
        data={
            "username": "test@fintrack.com",
            "password": "TestPassword123!",
        },
    )

    assert login.status_code == 200

    token = login.json()["access_token"]

    return {
        "Authorization": f"Bearer {token}"
    }


@pytest.fixture
def expense_category(client, auth_headers):
    response = client.get(
        "/api/categories",
        params={"type": "expense"},
        headers=auth_headers,
    )

    assert response.status_code == 200

    return response.json()[0]["id"]

@pytest.fixture
def income_category(client, auth_headers):
    response = client.get(
        "/api/categories",
        params={"type": "income"},
        headers=auth_headers,
    )

    assert response.status_code == 200

    return response.json()[0]["id"]


@pytest.fixture
def sample_transactions(
    client,
    auth_headers,
    income_category,
    expense_category,
):
    transactions = [
        {
            "category_id": income_category,
            "type": "income",
            "amount": "25000.00",
            "date": "2026-12-01",
            "description": "Salary",
        },
        {
            "category_id": expense_category,
            "type": "expense",
            "amount": "1500.50",
            "date": "2026-12-03",
            "description": "First expense",
        },
        {
            "category_id": expense_category,
            "type": "expense",
            "amount": "800.00",
            "date": "2026-12-04",
            "description": "Second expense",
        },
        {
            "category_id": expense_category,
            "type": "expense",
            "amount": "1200.00",
            "date": "2026-12-05",
            "description": "Third expense",
        },
    ]

    result = []

    for transaction in transactions:
        response = client.post(
            "/api/transactions",
            json=transaction,
            headers=auth_headers,
        )

        assert response.status_code == 201

        result.append(response.json())

    return result


@pytest.fixture
def second_user_headers(client):
    response = client.post(
        "/api/auth/register",
        json={
            "email": "second@fintrack.com",
            "password": "SecondPassword123!",
        },
    )

    assert response.status_code == 201

    response = client.post(
        "/api/auth/login",
        data={
            "username": "second@fintrack.com",
            "password": "SecondPassword123!",
        },
    )

    assert response.status_code == 200

    return {
        "Authorization": (
            f"Bearer {response.json()['access_token']}"
        )
    }