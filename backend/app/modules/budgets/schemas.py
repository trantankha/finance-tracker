from pydantic import BaseModel, ConfigDict, Field
from uuid import UUID
from typing import Optional
from datetime import datetime
from app.modules.categories.schemas import CategoryResponse

class BudgetBase(BaseModel):
    amount: float = Field(gt=0, description="Budget amount")
    month: int = Field(ge=1, le=12)
    year: int = Field(ge=2000)
    category_id: UUID

class BudgetCreate(BudgetBase):
    pass

class BudgetUpdate(BaseModel):
    amount: Optional[float] = Field(None, gt=0)

class BudgetResponse(BudgetBase):
    id: UUID
    user_id: UUID
    created_at: datetime
    category: CategoryResponse
    spent: float = 0.0 # Calculated field for progress
    
    model_config = ConfigDict(from_attributes=True)
