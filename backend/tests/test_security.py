from decimal import Decimal


def test_transaction_list_isolation(
    client, sample_transactions, second_user_headers
):
    response = client.get(
        "/api/transactions",
        headers=second_user_headers,
    )

    assert response.status_code == 200
    assert response.json() == []


def test_cannot_read_other_user_transaction(
    client, sample_transactions, second_user_headers
):
    transaction_id = sample_transactions[0]["id"]

    response = client.get(
        f"/api/transactions/{transaction_id}",
        headers=second_user_headers,
    )

    assert response.status_code == 404


def test_cannot_update_other_user_transaction(
    client, sample_transactions, second_user_headers
):
    transaction = sample_transactions[0]

    response = client.put(
        f"/api/transactions/{transaction['id']}",
        headers=second_user_headers,
        json={
            "category_id": transaction["category_id"],
            "type": "income",
            "amount": "99999.00",
            "date": "2026-12-01",
        },
    )

    assert response.status_code == 404


def test_cannot_delete_other_user_transaction(
    client,
    auth_headers,
    sample_transactions,
    second_user_headers,
):
    transaction_id = sample_transactions[0]["id"]
    url = f"/api/transactions/{transaction_id}"

    response = client.delete(
        url,
        headers=second_user_headers,
    )

    assert response.status_code == 404

    response = client.get(
        url,
        headers=auth_headers,
    )

    assert response.status_code == 200


def test_cannot_use_other_user_category(
    client, expense_category, second_user_headers
):
    response = client.post(
        "/api/transactions",
        headers=second_user_headers,
        json={
            "category_id": expense_category,
            "type": "expense",
            "amount": "100.00",
            "date": "2026-12-06",
        },
    )

    assert response.status_code == 404


def test_cannot_modify_other_user_category(
    client, expense_category, second_user_headers
):
    response = client.put(
        f"/api/categories/{expense_category}",
        headers=second_user_headers,
        json={"name": "Unauthorized change"},
    )

    assert response.status_code == 404


def test_cannot_delete_other_user_category(
    client, expense_category, second_user_headers
):
    response = client.delete(
        f"/api/categories/{expense_category}",
        headers=second_user_headers,
    )

    assert response.status_code == 404


def test_analytics_isolation(
    client, sample_transactions, second_user_headers
):
    response = client.get(
        "/api/analytics/dashboard",
        headers=second_user_headers,
    )

    assert response.status_code == 200

    data = response.json()

    assert Decimal(data["total"]["income"]) == Decimal("0")
    assert Decimal(data["total"]["expenses"]) == Decimal("0")
    assert data["total"]["transaction_count"] == 0


def test_budget_isolation(
    client, auth_headers, second_user_headers
):
    response = client.put(
        "/api/budgets",
        headers=auth_headers,
        json={
            "month": 12,
            "year": 2026,
            "amount": "10000.00",
        },
    )

    assert response.status_code == 200

    response = client.get(
        "/api/budgets",
        headers=second_user_headers,
        params={
            "month": 12,
            "year": 2026,
        },
    )

    assert response.status_code == 200
    assert response.json()["status"] == "not_set"