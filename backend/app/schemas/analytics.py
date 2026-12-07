from datetime import date as DateValue
from decimal import Decimal

from pydantic import BaseModel

from app.schemas.budget import BudgetResponse
from app.schemas.transaction import TransactionResponse


class FinancialTotals(BaseModel):
    income: Decimal
    expenses: Decimal
    balance: Decimal
    transaction_count: int


class CategoryBreakdown(BaseModel):
    category_id: int
    category_name: str
    amount: Decimal
    percentage: Decimal


class DailyStatistics(BaseModel):
    date: DateValue
    income: Decimal
    expenses: Decimal
    balance: Decimal


class DashboardResponse(BaseModel):
    currency: str = "UAH"

    total: FinancialTotals
    monthly: FinancialTotals

    budget: BudgetResponse

    expense_categories: list[CategoryBreakdown]
    recent_transactions: list[TransactionResponse]


class AnalyticsResponse(BaseModel):
    currency: str = "UAH"

    date_from: DateValue
    date_to: DateValue

    totals: FinancialTotals

    opening_balance: Decimal
    closing_balance: Decimal
    average_daily_expenses: Decimal

    expense_categories: list[CategoryBreakdown]
    daily_statistics: list[DailyStatistics]