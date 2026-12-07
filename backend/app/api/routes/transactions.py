from datetime import date as DateValue
from typing import Literal

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query,
    Response,
    status,
)
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.core.metrics import TRANSACTIONS_CREATED
from app.db.session import get_db
from app.models.category import Category
from app.models.transaction import Transaction
from app.models.user import User
from app.schemas.transaction import (
    TransactionCreate,
    TransactionResponse,
    TransactionType,
    TransactionUpdate,
)


router = APIRouter(
    prefix="/api/transactions",
    tags=["Transactions"],
)


def get_owned_transaction(
    transaction_id: int,
    user_id: int,
    db: Session,
) -> Transaction:
    transaction = db.scalar(
        select(Transaction).where(
            Transaction.id == transaction_id,
            Transaction.user_id == user_id,
        )
    )

    if transaction is None:
        raise HTTPException(
            status_code=404,
            detail="Transaction not found",
        )

    return transaction


def validate_category(
    category_id: int,
    transaction_type: str,
    user_id: int,
    db: Session,
) -> None:
    category = db.scalar(
        select(Category).where(
            Category.id == category_id,
            Category.user_id == user_id,
        )
    )

    if category is None:
        raise HTTPException(
            status_code=404,
            detail="Category not found",
        )

    if category.type != transaction_type:
        raise HTTPException(
            status_code=400,
            detail="Category type does not match transaction type",
        )


@router.get("", response_model=list[TransactionResponse])
def list_transactions(
    type: TransactionType | None = None,
    category_id: int | None = Query(default=None, gt=0),
    date_from: DateValue | None = None,
    date_to: DateValue | None = None,
    sort_by: Literal["date", "amount"] = "date",
    order: Literal["asc", "desc"] = "desc",
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if date_from and date_to and date_from > date_to:
        raise HTTPException(
            status_code=400,
            detail="Invalid date range",
        )

    query = select(Transaction).where(
        Transaction.user_id == current_user.id
    )

    if type is not None:
        query = query.where(Transaction.type == type)

    if category_id is not None:
        query = query.where(
            Transaction.category_id == category_id
        )

    if date_from is not None:
        query = query.where(Transaction.date >= date_from)

    if date_to is not None:
        query = query.where(Transaction.date <= date_to)

    sort_column = (
        Transaction.amount
        if sort_by == "amount"
        else Transaction.date
    )

    if order == "asc":
        query = query.order_by(
            sort_column.asc(),
            Transaction.id.asc(),
        )
    else:
        query = query.order_by(
            sort_column.desc(),
            Transaction.id.desc(),
        )

    query = query.offset(offset).limit(limit)

    return db.scalars(query).all()


@router.get(
    "/{transaction_id}",
    response_model=TransactionResponse,
)
def get_transaction(
    transaction_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return get_owned_transaction(
        transaction_id,
        current_user.id,
        db,
    )


@router.post(
    "",
    response_model=TransactionResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_transaction(
    data: TransactionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    validate_category(
        data.category_id,
        data.type,
        current_user.id,
        db,
    )

    transaction = Transaction(
        user_id=current_user.id,
        category_id=data.category_id,
        type=data.type,
        amount=data.amount,
        date=data.date,
        description=data.description,
    )

    try:
        db.add(transaction)
        db.commit()

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Unable to create transaction",
        ) from None

    TRANSACTIONS_CREATED.labels(
        type=data.type
    ).inc()

    db.refresh(transaction)

    return transaction


@router.put(
    "/{transaction_id}",
    response_model=TransactionResponse,
)
def update_transaction(
    transaction_id: int,
    data: TransactionUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    transaction = get_owned_transaction(
        transaction_id,
        current_user.id,
        db,
    )

    validate_category(
        data.category_id,
        data.type,
        current_user.id,
        db,
    )

    transaction.category_id = data.category_id
    transaction.type = data.type
    transaction.amount = data.amount
    transaction.date = data.date
    transaction.description = data.description

    try:
        db.commit()

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Unable to update transaction",
        ) from None

    db.refresh(transaction)

    return transaction


@router.delete(
    "/{transaction_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_transaction(
    transaction_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    transaction = get_owned_transaction(
        transaction_id,
        current_user.id,
        db,
    )

    db.delete(transaction)
    db.commit()

    return Response(
        status_code=status.HTTP_204_NO_CONTENT,
    )