from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


CategoryType = Literal["income", "expense"]


class CategoryCreate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    name: str = Field(min_length=1, max_length=100)
    type: CategoryType


class CategoryUpdate(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    name: str = Field(min_length=1, max_length=100)


class CategoryResponse(BaseModel):
    id: int
    name: str
    type: CategoryType
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)