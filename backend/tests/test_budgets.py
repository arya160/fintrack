from decimal import Decimal

import pytest


PERIOD = {"month": 12, "year": 2026}


def test_budget_not_set(
    client, auth_headers, sample_transactions
):
    response = client.get(
        "/api/budgets",
        headers=auth_headers,
        params=PERIOD,
    )

    assert response.status_code == 200

    data = response.json()

    assert data["status"] == "not_set"
    assert data["amount"] is None
    assert Decimal(data["spent"]) == Decimal("3500.50")


@pytest.mark.parametrize(
    "amount, expected_status, remaining, percentage",
    [
        ("10000.00", "normal", "6499.50", "35.00"),
        ("4000.00", "warning", "499.50", "87.51"),
        ("3000.00", "exceeded", "-500.50", "116.68"),
    ],
)
def test_budget_status(
    client,
    auth_headers,
    sample_transactions,
    amount,
    expected_status,
    remaining,
    percentage,
):
    response = client.put(
        "/api/budgets",
        headers=auth_headers,
        json={
            **PERIOD,
            "amount": amount,
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert data["status"] == expected_status
    assert Decimal(data["remaining"]) == Decimal(remaining)
    assert Decimal(data["percentage"]) == Decimal(percentage)


def test_budget_update(client, auth_headers):
    response = client.put(
        "/api/budgets",
        headers=auth_headers,
        json={**PERIOD, "amount": "10000.00"},
    )

    assert response.status_code == 200
    budget_id = response.json()["id"]

    response = client.put(
        "/api/budgets",
        headers=auth_headers,
        json={**PERIOD, "amount": "15000.00"},
    )

    assert response.status_code == 200
    assert response.json()["id"] == budget_id
    assert Decimal(response.json()["amount"]) == Decimal("15000.00")


def test_invalid_budget(client, auth_headers):
    response = client.put(
        "/api/budgets",
        headers=auth_headers,
        json={**PERIOD, "amount": "-1000.00"},
    )

    assert response.status_code == 422


def test_delete_budget(client, auth_headers):
    response = client.put(
        "/api/budgets",
        headers=auth_headers,
        json={**PERIOD, "amount": "10000.00"},
    )

    assert response.status_code == 200

    response = client.delete(
        "/api/budgets",
        headers=auth_headers,
        params=PERIOD,
    )

    assert response.status_code == 204

    response = client.get(
        "/api/budgets",
        headers=auth_headers,
        params=PERIOD,
    )

    assert response.status_code == 200
    assert response.json()["status"] == "not_set"


def test_budget_without_auth(client):
    response = client.get(
        "/api/budgets",
        params=PERIOD,
    )

    assert response.status_code == 401