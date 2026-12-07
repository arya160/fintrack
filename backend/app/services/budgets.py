from decimal import Decimal

from sqlalchemy import extract, func, select
from sqlalchemy.orm import Session

from app.models.budget import Budget
from app.models.transaction import Transaction
from app.schemas.budget import BudgetResponse


def get_budget_summary(
    db: Session,
    user_id: int,
    month: int,
    year: int,
) -> BudgetResponse:

    budget = db.scalar(
        select(Budget).where(
            Budget.user_id == user_id,
            Budget.month == month,
            Budget.year == year,
        )
    )

    spent = db.scalar(
        select(
            func.coalesce(
                func.sum(Transaction.amount), 0
            )
        ).where(
            Transaction.user_id == user_id,
            Transaction.type == "expense",
            extract("month", Transaction.date) == month,
            extract("year", Transaction.date) == year,
        )
    )

    spent = Decimal(spent)

    if budget is None:
        return BudgetResponse(
            id=None,
            month=month,
            year=year,
            amount=None,
            spent=spent,
            remaining=None,
            percentage=None,
            status="not_set",
        )

    remaining = budget.amount - spent

    percentage = (
        spent / budget.amount * Decimal("100")
    ).quantize(Decimal("0.01"))

    if spent > budget.amount:
        budget_status = "exceeded"
    elif spent >= budget.amount * Decimal("0.8"):
        budget_status = "warning"
    else:
        budget_status = "normal"

    return BudgetResponse(
        id=budget.id,
        month=month,
        year=year,
        amount=budget.amount,
        spent=spent,
        remaining=remaining,
        percentage=percentage,
        status=budget_status,
    )