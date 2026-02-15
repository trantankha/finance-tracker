from typing import Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from sqlalchemy.orm import joinedload
from datetime import date
from uuid import UUID
import csv
import io
from fastapi.responses import StreamingResponse

from app.core import database, deps
from app.modules.transactions import models, schemas
from app.modules.users import models as user_models
from app.modules.gamification.services import process_gamification
from app.modules.wallets.services import update_wallet_balance_on_create, update_wallet_balance_on_delete

router = APIRouter()

@router.get("/", response_model=List[schemas.TransactionResponse])
async def read_transactions(
    db: AsyncSession = Depends(database.get_db),
    current_user: user_models.User = Depends(deps.get_current_active_user),
    skip: int = 0,
    limit: int = 100,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    search: Optional[str] = None,
    category_id: Optional[UUID] = None,
    type: Optional[str] = None,
) -> Any:
    """
    Retrieve transactions.
    """
    query = select(models.Transaction).options(joinedload(models.Transaction.category)).where(models.Transaction.user_id == current_user.id)
    
    if start_date:
        query = query.where(models.Transaction.date >= start_date)
    if end_date:
        query = query.where(models.Transaction.date <= end_date)
    if search:
        query = query.where(models.Transaction.description.ilike(f"%{search}%"))
    if category_id:
        query = query.where(models.Transaction.category_id == category_id)
    if type:
         query = query.where(models.Transaction.type == type)

    query = query.order_by(desc(models.Transaction.date)).offset(skip).limit(limit)
    result = await db.execute(query)
    transactions = result.scalars().all()
    return transactions

@router.post("/", response_model=schemas.TransactionResponse)
async def create_transaction(
    *,
    db: AsyncSession = Depends(database.get_db),
    transaction_in: schemas.TransactionCreate,
    current_user: user_models.User = Depends(deps.get_current_active_user),
    background_tasks: BackgroundTasks,
) -> Any:
    """
    Create new transaction.
    """
    transaction = models.Transaction(
        **transaction_in.model_dump(),
        user_id=current_user.id
    )
    db.add(transaction)
    await db.flush()  # Get the ID before wallet update

    # Update wallet balance if linked
    await update_wallet_balance_on_create(db, transaction)

    await db.commit()
    await db.refresh(transaction)
    # Re-fetch with category eagerly loaded for response serialization
    result = await db.execute(
        select(models.Transaction)
        .options(joinedload(models.Transaction.category))
        .where(models.Transaction.id == transaction.id)
    )
    transaction = result.scalars().first()

    # Trigger gamification processing in background
    async def _run_gamification():
        async with database.SessionLocal() as bg_db:
            await process_gamification(bg_db, current_user.id)

    background_tasks.add_task(_run_gamification)

    return transaction


@router.put("/{transaction_id}", response_model=schemas.TransactionResponse)
async def update_transaction(
    *,
    db: AsyncSession = Depends(database.get_db),
    transaction_id: UUID,
    transaction_in: schemas.TransactionUpdate,
    current_user: user_models.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Update a transaction.
    """
    result = await db.execute(select(models.Transaction).where(models.Transaction.id == transaction_id))
    transaction = result.scalars().first()
    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    if transaction.user_id != current_user.id:
        raise HTTPException(status_code=400, detail="Not enough permissions")
    
    
    # 1. Reverse balance impact of OLD state
    await update_wallet_balance_on_delete(db, transaction)

    update_data = transaction_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(transaction, field, value)
    
    # 2. Apply balance impact of NEW state
    await update_wallet_balance_on_create(db, transaction)

    
    db.add(transaction)
    await db.commit()
    await db.refresh(transaction)
    return transaction

@router.delete("/{transaction_id}", response_model=schemas.TransactionResponse)
async def delete_transaction(
    *,
    db: AsyncSession = Depends(database.get_db),
    transaction_id: UUID,
    current_user: user_models.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Delete a transaction.
    """
    result = await db.execute(select(models.Transaction).where(models.Transaction.id == transaction_id))
    transaction = result.scalars().first()
    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    if transaction.user_id != current_user.id:
        raise HTTPException(status_code=400, detail="Not enough permissions")
    
    # Reverse wallet balance before deleting
    await update_wallet_balance_on_delete(db, transaction)

    await db.delete(transaction)
    await db.commit()
    return transaction

@router.get("/export", response_class=StreamingResponse)
async def export_transactions(
    db: AsyncSession = Depends(database.get_db),
    current_user: user_models.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Export all transactions as CSV.
    """
    query = select(models.Transaction).options(joinedload(models.Transaction.category)).where(models.Transaction.user_id == current_user.id).order_by(desc(models.Transaction.date))
    result = await db.execute(query)
    transactions = result.scalars().all()

    output = io.StringIO()
    writer = csv.writer(output)
    
    # Write header
    writer.writerow(["Date", "Description", "Amount", "Type", "Category"])
    
    # Write data
    for t in transactions:
        writer.writerow([
            t.date,
            t.description,
            t.amount,
            t.type,
            t.category.name if t.category else "Uncategorized"
        ])
    
    output.seek(0)
    
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=transactions.csv"}
    )
