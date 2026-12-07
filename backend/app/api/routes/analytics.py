from datetime import date as DateValue
from decimal import Decimal

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query,
)
from sqlalchemy import extract, select
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.db.session import get_db
from app.models.transaction import Transaction
from app.models.user import User
from app.schemas.analytics import (
    AnalyticsResponse,
    DashboardResponse,
)
from app.services.analytics import (
    get_daily_statistics,
    get_expense_categories,
    get_monthly_totals,
    get_totals,
)
from app.services.budgets import get_budget_summary


router = APIRouter(
    prefix="/api/analytics",
    tags=["Analytics"],
)


@router.get(
    "/dashboard",
    response_model=DashboardResponse,
)
def dashboard(
    month: int | None = Query(
        default=None,
        ge=1,
        le=12,
    ),
    year: int | None = Query(
        default=None,
        ge=1900,
        le=9999,
    ),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    today = DateValue.today()

    month = month if month is not None else today.month
    year = year if year is not None else today.year

    total = get_totals(db, current_user.id)

    monthly = get_monthly_totals(
        db,
        current_user.id,
        month,
        year,
    )

    budget = get_budget_summary(
        db,
        current_user.id,
        month,
        year,
    )

    expense_categories = get_expense_categories(
        db,
        current_user.id,
        extract("month", Transaction.date) == month,
        extract("year", Transaction.date) == year,
    )

    recent_transactions = db.scalars(
        select(Transaction)
        .where(
            Transaction.user_id == current_user.id,
        )
        .order_by(
            Transaction.date.desc(),
            Transaction.id.desc(),
        )
        .limit(5)
    ).all()

    return DashboardResponse(
        total=total,
        monthly=monthly,
        budget=budget,
        expense_categories=expense_categories,
        recent_transactions=recent_transactions,
    )


@router.get(
    "/report",
    response_model=AnalyticsResponse,
)
def analytics_report(
    date_from: DateValue,
    date_to: DateValue,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if date_from > date_to:
        raise HTTPException(
            status_code=400,
            detail="Invalid date range",
        )

    days = (date_to - date_from).days + 1

    if days > 366:
        raise HTTPException(
            status_code=400,
            detail="Date range cannot exceed 366 days",
        )

    filters = (
        Transaction.date >= date_from,
        Transaction.date <= date_to,
    )

    totals = get_totals(
        db,
        current_user.id,
        *filters,
    )

    opening_balance = get_totals(
        db,
        current_user.id,
        Transaction.date < date_from,
    ).balance

    expense_categories = get_expense_categories(
        db,
        current_user.id,
        *filters,
    )

    daily_statistics = get_daily_statistics(
        db,
        current_user.id,
        date_from,
        date_to,
        opening_balance,
    )

    average_daily_expenses = (
        totals.expenses / Decimal(days)
    ).quantize(Decimal("0.01"))

    return AnalyticsResponse(
        date_from=date_from,
        date_to=date_to,
        totals=totals,
        opening_balance=opening_balance,
        closing_balance=opening_balance + totals.balance,
        average_daily_expenses=average_daily_expenses,
        expense_categories=expense_categories,
        daily_statistics=daily_statistics,
    )