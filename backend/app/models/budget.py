from decimal import Decimal

from sqlalchemy import (
    CheckConstraint,
    ForeignKey,
    Numeric,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class Budget(Base):
    __tablename__ = "budgets"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "month",
            "year",
            name="uq_budget_user_month_year",
        ),
        CheckConstraint(
            "month BETWEEN 1 AND 12",
            name="ck_budget_month",
        ),
        CheckConstraint(
            "year BETWEEN 1900 AND 9999",
            name="ck_budget_year",
        ),
        CheckConstraint(
            "amount > 0",
            name="ck_budget_amount",
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )

    month: Mapped[int] = mapped_column(nullable=False)

    year: Mapped[int] = mapped_column(nullable=False)

    amount: Mapped[Decimal] = mapped_column(
        Numeric(14, 2),
        nullable=False,
    )