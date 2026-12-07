from datetime import date, timedelta
from decimal import Decimal

from sqlalchemy import case, extract, func, select
from sqlalchemy.orm import Session

from app.models.category import Category
from app.models.transaction import Transaction
from app.schemas.analytics import (
    CategoryBreakdown,
    DailyStatistics,
    FinancialTotals,
)


ZERO = Decimal("0.00")


def get_totals(
    db: Session,
    user_id: int,
    *filters,
) -> FinancialTotals:

    income_expression = case(
        (Transaction.type == "income", Transaction.amount),
        else_=0,
    )

    expense_expression = case(
        (Transaction.type == "expense", Transaction.amount),
        else_=0,
    )

    income, expenses, count = db.execute(
        select(
            func.coalesce(func.sum(income_expression), 0),
            func.coalesce(func.sum(expense_expression), 0),
            func.count(Transaction.id),
        ).where(
            Transaction.user_id == user_id,
            *filters,
        )
    ).one()

    income = Decimal(income)
    expenses = Decimal(expenses)

    return FinancialTotals(
        income=income,
        expenses=expenses,
        balance=income - expenses,
        transaction_count=count,
    )


def get_monthly_totals(
    db: Session,
    user_id: int,
    month: int,
    year: int,
) -> FinancialTotals:

    return get_totals(
        db,
        user_id,
        extract("month", Transaction.date) == month,
        extract("year", Transaction.date) == year,
    )


def get_expense_categories(
    db: Session,
    user_id: int,
    *filters,
) -> list[CategoryBreakdown]:

    rows = db.execute(
        select(
            Category.id,
            Category.name,
            func.sum(Transaction.amount).label("total"),
        )
        .select_from(Transaction)
        .join(
            Category,
            Transaction.category_id == Category.id,
        )
        .where(
            Transaction.user_id == user_id,
            Category.user_id == user_id,
            Transaction.type == "expense",
            *filters,
        )
        .group_by(Category.id, Category.name)
        .order_by(
            func.sum(Transaction.amount).desc(),
            Category.id.asc(),
        )
    ).all()

    total_expenses = sum(
        (Decimal(row.total) for row in rows),
        ZERO,
    )

    return [
        CategoryBreakdown(
            category_id=row.id,
            category_name=row.name,
            amount=Decimal(row.total),
            percentage=(
                Decimal(row.total)
                / total_expenses
                * Decimal("100")
            ).quantize(Decimal("0.01")),
        )
        for row in rows
    ]


def get_daily_statistics(
    db: Session,
    user_id: int,
    date_from: date,
    date_to: date,
    opening_balance: Decimal,
) -> list[DailyStatistics]:

    rows = db.execute(
        select(
            Transaction.date,
            Transaction.type,
            func.sum(Transaction.amount).label("total"),
        )
        .where(
            Transaction.user_id == user_id,
            Transaction.date >= date_from,
            Transaction.date <= date_to,
        )
        .group_by(
            Transaction.date,
            Transaction.type,
        )
    ).all()

    daily_values = {}

    for row in rows:
        daily_values.setdefault(
            row.date,
            {
                "income": ZERO,
                "expense": ZERO,
            },
        )

        daily_values[row.date][row.type] = Decimal(
            row.total
        )

    result = []
    balance = opening_balance
    current_date = date_from

    while current_date <= date_to:
        values = daily_values.get(
            current_date,
            {
                "income": ZERO,
                "expense": ZERO,
            },
        )

        income = values["income"]
        expenses = values["expense"]

        balance += income - expenses

        result.append(
            DailyStatistics(
                date=current_date,
                income=income,
                expenses=expenses,
                balance=balance,
            )
        )

        if current_date == date_to:
            break

        current_date += timedelta(days=1)

    return result