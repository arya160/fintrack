from sqlalchemy.orm import Session

from app.models.category import Category


DEFAULT_INCOME_CATEGORIES = [
    "Salary",
    "Freelance",
    "Gifts",
    "Other Income",
]

DEFAULT_EXPENSE_CATEGORIES = [
    "Groceries",
    "Transport",
    "Housing",
    "Shopping",
    "Entertainment",
    "Healthcare",
    "Education",
    "Subscriptions",
    "Other Expenses",
]


def create_default_categories(
    db: Session,
    user_id: int,
) -> None:
    categories = [
        Category(
            user_id=user_id,
            name=name,
            type="income",
        )
        for name in DEFAULT_INCOME_CATEGORIES
    ]

    categories.extend(
        Category(
            user_id=user_id,
            name=name,
            type="expense",
        )
        for name in DEFAULT_EXPENSE_CATEGORIES
    )

    db.add_all(categories)