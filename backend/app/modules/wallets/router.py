from typing import Any, List
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core import database, deps
from app.modules.users import models as user_models
from app.modules.wallets import models, schemas, services

router = APIRouter()


@router.get("/", response_model=List[schemas.WalletResponse])
async def list_wallets(
    db: AsyncSession = Depends(database.get_db),
    current_user: user_models.User = Depends(deps.get_current_active_user),
) -> Any:
    """List all wallets for the current user."""
    result = await db.execute(
        select(models.Wallet)
        .where(models.Wallet.user_id == current_user.id)
        .order_by(models.Wallet.created_at)
    )
    return result.scalars().all()


@router.post("/", response_model=schemas.WalletResponse, status_code=201)
async def create_wallet(
    *,
    db: AsyncSession = Depends(database.get_db),
    wallet_in: schemas.WalletCreate,
    current_user: user_models.User = Depends(deps.get_current_active_user),
) -> Any:
    """Create a new wallet."""
    wallet = models.Wallet(
        **wallet_in.model_dump(),
        user_id=current_user.id,
    )
    db.add(wallet)
    await db.commit()
    await db.refresh(wallet)
    return wallet


@router.put("/{wallet_id}", response_model=schemas.WalletResponse)
async def update_wallet(
    *,
    db: AsyncSession = Depends(database.get_db),
    wallet_id: UUID,
    wallet_in: schemas.WalletUpdate,
    current_user: user_models.User = Depends(deps.get_current_active_user),
) -> Any:
    """Update a wallet's metadata (not balance — that's managed by transactions)."""
    wallet = await db.get(models.Wallet, wallet_id)
    if not wallet or wallet.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Wallet not found")

    update_data = wallet_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(wallet, field, value)

    await db.commit()
    await db.refresh(wallet)
    return wallet


@router.delete("/{wallet_id}", response_model=schemas.WalletResponse)
async def delete_wallet(
    *,
    db: AsyncSession = Depends(database.get_db),
    wallet_id: UUID,
    current_user: user_models.User = Depends(deps.get_current_active_user),
) -> Any:
    """Delete a wallet. Transactions linked to this wallet will have wallet_id set to NULL."""
    wallet = await db.get(models.Wallet, wallet_id)
    if not wallet or wallet.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Wallet not found")

    await db.delete(wallet)
    await db.commit()
    return wallet


@router.post("/transfer", response_model=schemas.TransferResponse)
async def transfer_funds(
    *,
    db: AsyncSession = Depends(database.get_db),
    transfer_in: schemas.TransferRequest,
    current_user: user_models.User = Depends(deps.get_current_active_user),
) -> Any:
    """Transfer funds between two wallets (atomic operation)."""
    try:
        result = await services.create_transfer(db, current_user.id, transfer_in)
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/net-worth", response_model=schemas.NetWorthResponse)
async def get_net_worth(
    db: AsyncSession = Depends(database.get_db),
    current_user: user_models.User = Depends(deps.get_current_active_user),
) -> Any:
    """Get net worth: total assets - total liabilities."""
    return await services.get_net_worth(db, current_user.id)
