from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, Field


class BudgetCreate(BaseModel):
    month: int = Field(ge=1, le=12)
    year: int = Field(ge=1900, le=9999)

    amount: Decimal = Field(
        gt=0,
        max_digits=14,
        decimal_places=2,
    )


class BudgetResponse(BaseModel):
    id: int | None
    month: int
    year: int
    amount: Decimal | None
    spent: Decimal
    remaining: Decimal | None
    percentage: Decimal | None

    status: Literal[
        "not_set",
        "normal",
        "warning",
        "exceeded",
    ]