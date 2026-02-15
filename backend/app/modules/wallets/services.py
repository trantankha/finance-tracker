import logging
import uuid
from uuid import UUID
from datetime import datetime

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.wallets.models import Wallet
from app.modules.wallets.schemas import LIABILITY_TYPES, NetWorthResponse, TransferRequest, WalletResponse
from app.modules.transactions.models import Transaction

logger = logging.getLogger(__name__)


async def update_wallet_balance_on_create(db: AsyncSession, transaction: Transaction) -> None:
    """Adjust wallet balance when a transaction is created."""
    if not transaction.wallet_id:
        return

    wallet = await db.get(Wallet, transaction.wallet_id)
    if not wallet:
        return

    amount = float(transaction.amount)
    if transaction.type == "expense":
        wallet.balance = float(wallet.balance) - amount
    elif transaction.type == "income":
        wallet.balance = float(wallet.balance) + amount
    # transfer type is handled by create_transfer()


async def update_wallet_balance_on_delete(db: AsyncSession, transaction: Transaction) -> None:
    """Reverse wallet balance adjustment when a transaction is deleted."""
    if not transaction.wallet_id:
        return

    wallet = await db.get(Wallet, transaction.wallet_id)
    if not wallet:
        return

    amount = float(transaction.amount)
    if transaction.type == "expense":
        wallet.balance = float(wallet.balance) + amount  # Reverse: add back
    elif transaction.type == "income":
        wallet.balance = float(wallet.balance) - amount  # Reverse: subtract
    elif transaction.type == "transfer":
        # For transfer transactions, we need to check the transfer pair
        # Expense side of transfer: add back
        # Income side of transfer: subtract
        if amount < 0 or transaction.description.startswith("Transfer to"):
            wallet.balance = float(wallet.balance) + amount
        else:
            wallet.balance = float(wallet.balance) - amount


async def create_transfer(
    db: AsyncSession,
    user_id: UUID,
    transfer: TransferRequest,
) -> dict:
    """
    Atomic transfer: debit from_wallet, credit to_wallet, create 2 linked transactions.
    All within a single DB transaction for consistency.
    """
    # Validate wallets belong to user
    from_wallet = await db.get(Wallet, transfer.from_wallet_id)
    to_wallet = await db.get(Wallet, transfer.to_wallet_id)

    if not from_wallet or from_wallet.user_id != user_id:
        raise ValueError("Source wallet not found or not yours")
    if not to_wallet or to_wallet.user_id != user_id:
        raise ValueError("Destination wallet not found or not yours")
    if from_wallet.id == to_wallet.id:
        raise ValueError("Cannot transfer to the same wallet")

    transfer_id = uuid.uuid4()
    amount = transfer.amount
    now = datetime.now()

    # Debit source wallet
    from_wallet.balance = float(from_wallet.balance) - amount

    # Credit destination wallet
    to_wallet.balance = float(to_wallet.balance) + amount

    # Create expense transaction (from wallet)
    txn_out = Transaction(
        amount=amount,
        description=f"Transfer to {to_wallet.name}",
        date=now,
        type="transfer",
        user_id=user_id,
        wallet_id=from_wallet.id,
        transfer_id=transfer_id,
    )
    db.add(txn_out)

    # Create income transaction (to wallet)
    txn_in = Transaction(
        amount=amount,
        description=f"Transfer from {from_wallet.name}",
        date=now,
        type="transfer",
        user_id=user_id,
        wallet_id=to_wallet.id,
        transfer_id=transfer_id,
    )
    db.add(txn_in)

    await db.commit()
    await db.refresh(from_wallet)
    await db.refresh(to_wallet)

    logger.info(f"Transfer {transfer_id}: {from_wallet.name} -> {to_wallet.name}, ${amount}")

    return {
        "from_wallet": from_wallet,
        "to_wallet": to_wallet,
        "amount": amount,
        "transfer_id": transfer_id,
    }


async def get_net_worth(db: AsyncSession, user_id: UUID) -> NetWorthResponse:
    """Calculate net worth: total assets - total liabilities (respecting is_excluded)."""
    result = await db.execute(
        select(Wallet).where(Wallet.user_id == user_id)
    )
    wallets = result.scalars().all()

    total_assets = 0.0
    total_liabilities = 0.0

    for w in wallets:
        if w.is_excluded:
            continue
        balance = float(w.balance)
        if w.type in LIABILITY_TYPES:
            total_liabilities += abs(balance)
        else:
            total_assets += balance

    return NetWorthResponse(
        total_assets=round(total_assets, 2),
        total_liabilities=round(total_liabilities, 2),
        net_worth=round(total_assets - total_liabilities, 2),
        wallets=[WalletResponse.model_validate(w) for w in wallets],
    )
