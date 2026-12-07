from decimal import Decimal


def test_dashboard(
    client, auth_headers, sample_transactions
):
    response = client.get(
        "/api/analytics/dashboard",
        headers=auth_headers,
        params={
            "month": 12,
            "year": 2026,
        },
    )

    assert response.status_code == 200

    data = response.json()
    total = data["total"]

    assert data["currency"] == "UAH"

    assert Decimal(total["income"]) == Decimal("25000.00")
    assert Decimal(total["expenses"]) == Decimal("3500.50")
    assert Decimal(total["balance"]) == Decimal("21499.50")

    assert total["transaction_count"] == 4


def test_analytics_report(
    client, auth_headers, sample_transactions
):
    response = client.get(
        "/api/analytics/report",
        headers=auth_headers,
        params={
            "date_from": "2026-12-01",
            "date_to": "2026-12-06",
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert Decimal(data["opening_balance"]) == Decimal("0")
    assert Decimal(data["closing_balance"]) == Decimal("21499.50")

    assert Decimal(
        data["average_daily_expenses"]
    ) == Decimal("583.42")

    assert len(data["daily_statistics"]) == 6

    assert Decimal(
        data["daily_statistics"][-1]["balance"]
    ) == Decimal("21499.50")


def test_empty_dashboard(client, auth_headers):
    response = client.get(
        "/api/analytics/dashboard",
        headers=auth_headers,
        params={"month": 12, "year": 2026},
    )

    assert response.status_code == 200

    data = response.json()

    assert Decimal(data["total"]["balance"]) == Decimal("0")
    assert data["total"]["transaction_count"] == 0
    assert data["expense_categories"] == []
    assert data["recent_transactions"] == []


def test_invalid_date_range(client, auth_headers):
    response = client.get(
        "/api/analytics/report",
        headers=auth_headers,
        params={
            "date_from": "2026-12-06",
            "date_to": "2026-12-01",
        },
    )

    assert response.status_code == 400


def test_date_range_limit(client, auth_headers):
    response = client.get(
        "/api/analytics/report",
        headers=auth_headers,
        params={
            "date_from": "2024-01-01",
            "date_to": "2026-12-01",
        },
    )

    assert response.status_code == 400


def test_analytics_without_auth(client):
    response = client.get("/api/analytics/dashboard")

    assert response.status_code == 401