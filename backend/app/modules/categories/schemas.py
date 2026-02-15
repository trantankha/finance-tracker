from pydantic import BaseModel, ConfigDict
from uuid import UUID
from typing import Optional, Literal

class CategoryBase(BaseModel):
    name: str
    type: Literal["income", "expense"]
    icon: Optional[str] = None
    color: Optional[str] = None

class CategoryCreate(CategoryBase):
    pass

class CategoryUpdate(BaseModel):
    name: Optional[str] = None
    type: Optional[Literal["income", "expense"]] = None
    icon: Optional[str] = None
    color: Optional[str] = None

class CategoryResponse(CategoryBase):
    id: UUID
    user_id: Optional[UUID] = None
    is_system_default: bool
    model_config = ConfigDict(from_attributes=True)
