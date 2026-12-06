from datetime import date as DateValue, datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


TransactionType = Literal["income", "expense"]


class TransactionCreate(BaseModel):
    category_id: int = Field(gt=0)
    type: TransactionType
    amount: Decimal = Field(
        gt=0,
        max_digits=14,
        decimal_places=2,
    )
    date: DateValue
    description: str | None = Field(
        default=None,
        max_length=500,
    )

    model_config = ConfigDict(str_strip_whitespace=True)


class TransactionUpdate(TransactionCreate):
    pass


class TransactionResponse(BaseModel):
    id: int
    category_id: int
    type: TransactionType
    amount: Decimal
    date: DateValue
    description: str | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)