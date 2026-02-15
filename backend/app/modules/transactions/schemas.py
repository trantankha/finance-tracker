from pydantic import BaseModel, ConfigDict
from uuid import UUID
from typing import Optional, Literal
from datetime import datetime
from app.modules.categories.schemas import CategoryResponse

class TransactionBase(BaseModel):
    amount: float
    description: str
    date: datetime
    category_id: Optional[UUID] = None
    type: Literal["income", "expense", "transfer"]
    wallet_id: Optional[UUID] = None

class TransactionCreate(TransactionBase):
    pass

class TransactionUpdate(BaseModel):
    amount: Optional[float] = None
    description: Optional[str] = None
    date: Optional[datetime] = None
    category_id: Optional[UUID] = None
    type: Optional[Literal["income", "expense", "transfer"]] = None
    wallet_id: Optional[UUID] = None

class TransactionResponse(TransactionBase):
    id: UUID
    user_id: UUID
    created_at: datetime
    transfer_id: Optional[UUID] = None
    category: Optional[CategoryResponse] = None
    model_config = ConfigDict(from_attributes=True)

