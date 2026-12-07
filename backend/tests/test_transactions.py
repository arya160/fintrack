from decimal import Decimal


def test_create_income(
    client, auth_headers, income_category
):
    response = client.post(
        "/api/transactions",
        headers=auth_headers,
        json={
            "category_id": income_category,
            "type": "income",
            "amount": "25000.00",
            "date": "2026-12-01",
            "description": "Salary",
        },
    )

    assert response.status_code == 201

    data = response.json()

    assert data["type"] == "income"
    assert Decimal(data["amount"]) == Decimal("25000.00")


def test_create_expense(
    client, auth_headers, expense_category
):
    response = client.post(
        "/api/transactions",
        headers=auth_headers,
        json={
            "category_id": expense_category,
            "type": "expense",
            "amount": "1500.50",
            "date": "2026-12-03",
            "description": "Groceries",
        },
    )

    assert response.status_code == 201
    assert response.json()["type"] == "expense"


def test_list_transactions(
    client, auth_headers, sample_transactions
):
    response = client.get(
        "/api/transactions",
        headers=auth_headers,
    )

    assert response.status_code == 200
    assert len(response.json()) == 4


def test_filter_transactions(
    client, auth_headers, sample_transactions
):
    response = client.get(
        "/api/transactions",
        headers=auth_headers,
        params={"type": "expense"},
    )

    assert response.status_code == 200
    assert len(response.json()) == 3

    assert all(
        item["type"] == "expense"
        for item in response.json()
    )


def test_sort_transactions(
    client, auth_headers, sample_transactions
):
    response = client.get(
        "/api/transactions",
        headers=auth_headers,
        params={
            "type": "expense",
            "sort_by": "amount",
            "order": "desc",
        },
    )

    assert response.status_code == 200

    amounts = [
        Decimal(item["amount"])
        for item in response.json()
    ]

    assert amounts == [
        Decimal("1500.50"),
        Decimal("1200.00"),
        Decimal("800.00"),
    ]


def test_filter_by_date(
    client, auth_headers, sample_transactions
):
    response = client.get(
        "/api/transactions",
        headers=auth_headers,
        params={
            "date_from": "2026-12-03",
            "date_to": "2026-12-04",
        },
    )

    assert response.status_code == 200
    assert len(response.json()) == 2


def test_transaction_crud(
    client, auth_headers, expense_category
):
    data = {
        "category_id": expense_category,
        "type": "expense",
        "amount": "100.00",
        "date": "2026-12-06",
        "description": "Test transaction",
    }

    response = client.post(
        "/api/transactions",
        headers=auth_headers,
        json=data,
    )

    assert response.status_code == 201

    transaction_id = response.json()["id"]
    url = f"/api/transactions/{transaction_id}"

    response = client.get(
        url,
        headers=auth_headers,
    )

    assert response.status_code == 200

    data["amount"] = "150.00"

    response = client.put(
        url,
        headers=auth_headers,
        json=data,
    )

    assert response.status_code == 200
    assert Decimal(response.json()["amount"]) == Decimal("150.00")

    response = client.delete(
        url,
        headers=auth_headers,
    )

    assert response.status_code == 204

    response = client.get(
        url,
        headers=auth_headers,
    )

    assert response.status_code == 404


def test_negative_amount(
    client, auth_headers, expense_category
):
    response = client.post(
        "/api/transactions",
        headers=auth_headers,
        json={
            "category_id": expense_category,
            "type": "expense",
            "amount": "-500.00",
            "date": "2026-12-06",
        },
    )

    assert response.status_code == 422


def test_category_type_mismatch(
    client, auth_headers, expense_category
):
    response = client.post(
        "/api/transactions",
        headers=auth_headers,
        json={
            "category_id": expense_category,
            "type": "income",
            "amount": "500.00",
            "date": "2026-12-06",
        },
    )

    assert response.status_code == 400


def test_delete_used_category(
    client,
    auth_headers,
    expense_category,
    sample_transactions,
):
    response = client.delete(
        f"/api/categories/{expense_category}",
        headers=auth_headers,
    )

    assert response.status_code == 409


def test_transactions_without_auth(client):
    response = client.get("/api/transactions")

    assert response.status_code == 401