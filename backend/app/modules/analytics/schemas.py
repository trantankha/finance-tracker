from pydantic import BaseModel
from typing import List
from datetime import date

class SummaryStats(BaseModel):
    total_income: float
    total_expenses: float
    balance: float

class CategoryBreakdownItem(BaseModel):
    category_name: str
    amount: float
    percentage: float
    color: str | None = None

class MonthlyTrendItem(BaseModel):
    month: str
    income: float
    expense: float

class AnalyticsResponse(BaseModel):
    summary: SummaryStats
    category_breakdown: List[CategoryBreakdownItem]
    monthly_trend: List[MonthlyTrendItem]

# New Schemas for Advanced Analytics
class SankeyNode(BaseModel):
    id: str

class SankeyLink(BaseModel):
    source: str
    target: str
    value: float

class CashFlowResponse(BaseModel):
    nodes: List[SankeyNode]
    links: List[SankeyLink]

class BurnRatePoint(BaseModel):
    day: int
    spend: float

class FinancialTrendItem(BaseModel):
    category: str
    current: float = 0.0
    previous: float = 0.0
    percent_change: float = 0.0
