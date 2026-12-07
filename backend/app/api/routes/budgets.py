from fastapi import (
    APIRouter,
    Depends,
    Query,
    Response,
    status,
)
from sqlalchemy import delete
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.db.session import get_db
from app.models.budget import Budget
from app.models.user import User
from app.schemas.budget import (
    BudgetCreate,
    BudgetResponse,
)
from app.services.budgets import get_budget_summary


router = APIRouter(
    prefix="/api/budgets",
    tags=["Budgets"],
)


@router.get("", response_model=BudgetResponse)
def get_budget(
    month: int = Query(ge=1, le=12),
    year: int = Query(ge=1900, le=9999),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return get_budget_summary(
        db,
        current_user.id,
        month,
        year,
    )


@router.put("", response_model=BudgetResponse)
def set_budget(
    data: BudgetCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    statement = insert(Budget).values(
        user_id=current_user.id,
        month=data.month,
        year=data.year,
        amount=data.amount,
    )

    statement = statement.on_conflict_do_update(
        constraint="uq_budget_user_month_year",
        set_={"amount": data.amount},
    )

    db.execute(statement)
    db.commit()

    return get_budget_summary(
        db,
        current_user.id,
        data.month,
        data.year,
    )


@router.delete(
    "",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_budget(
    month: int = Query(ge=1, le=12),
    year: int = Query(ge=1900, le=9999),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    db.execute(
        delete(Budget).where(
            Budget.user_id == current_user.id,
            Budget.month == month,
            Budget.year == year,
        )
    )

    db.commit()

    return Response(
        status_code=status.HTTP_204_NO_CONTENT,
    )