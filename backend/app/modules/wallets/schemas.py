from pydantic import BaseModel, ConfigDict, Field
from uuid import UUID
from typing import Optional, Literal
from datetime import datetime


WalletType = Literal["CASH", "BANK", "CREDIT", "SAVINGS", "INVESTMENT"]

# Wallet types classified as liabilities (negative in net worth)
LIABILITY_TYPES = {"CREDIT"}


class WalletBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    type: WalletType
    currency: str = Field(default="USD", max_length=3)
    is_excluded: bool = False
    icon: str = Field(default="wallet", max_length=50)
    color: str = Field(default="#6366f1", max_length=7)


class WalletCreate(WalletBase):
    balance: float = Field(default=0, description="Initial balance")


class WalletUpdate(BaseModel):
    name: Optional[str] = Field(default=None, max_length=100)
    type: Optional[WalletType] = None
    currency: Optional[str] = Field(default=None, max_length=3)
    is_excluded: Optional[bool] = None
    icon: Optional[str] = Field(default=None, max_length=50)
    color: Optional[str] = Field(default=None, max_length=7)


class WalletResponse(WalletBase):
    id: UUID
    user_id: UUID
    balance: float
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


class TransferRequest(BaseModel):
    from_wallet_id: UUID
    to_wallet_id: UUID
    amount: float = Field(..., gt=0, description="Amount to transfer")
    description: str = Field(default="Transfer", max_length=255)


class TransferResponse(BaseModel):
    from_wallet: WalletResponse
    to_wallet: WalletResponse
    amount: float
    transfer_id: UUID


class NetWorthResponse(BaseModel):
    total_assets: float
    total_liabilities: float
    net_worth: float
    wallets: list[WalletResponse]
