from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.db.session import get_db
from app.models.category import Category
from app.models.transaction import Transaction
from app.models.user import User
from app.schemas.category import (
    CategoryCreate,
    CategoryResponse,
    CategoryType,
    CategoryUpdate,
)


router = APIRouter(
    prefix="/api/categories",
    tags=["Categories"],
)


def get_owned_category(
    category_id: int,
    user_id: int,
    db: Session,
) -> Category:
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

    return category


@router.get("", response_model=list[CategoryResponse])
def list_categories(
    type: CategoryType | None = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = select(Category).where(
        Category.user_id == current_user.id
    )

    if type is not None:
        query = query.where(Category.type == type)

    query = query.order_by(Category.type, Category.name)

    return db.scalars(query).all()


@router.post(
    "",
    response_model=CategoryResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_category(
    data: CategoryCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    category = Category(
        user_id=current_user.id,
        name=data.name,
        type=data.type,
    )

    try:
        db.add(category)
        db.commit()

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Category already exists",
        ) from None

    db.refresh(category)

    return category


@router.put(
    "/{category_id}",
    response_model=CategoryResponse,
)
def update_category(
    category_id: int,
    data: CategoryUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    category = get_owned_category(
        category_id,
        current_user.id,
        db,
    )

    category.name = data.name

    try:
        db.commit()

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Category already exists",
        ) from None

    db.refresh(category)

    return category


@router.delete(
    "/{category_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_category(
    category_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    category = get_owned_category(
        category_id,
        current_user.id,
        db,
    )

    transaction = db.scalar(
        select(Transaction.id).where(
            Transaction.category_id == category.id,
            Transaction.user_id == current_user.id,
        ).limit(1)
    )

    if transaction is not None:
        raise HTTPException(
            status_code=409,
            detail="Category is used by existing transactions",
        )

    try:
        db.delete(category)
        db.commit()

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Category is used by existing transactions",
        ) from None

    return Response(
        status_code=status.HTTP_204_NO_CONTENT
    )