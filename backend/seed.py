import asyncio
import logging
import random
import uuid
from decimal import Decimal
from datetime import datetime, timedelta
from sqlalchemy import select
from app.core.database import SessionLocal, engine
from app.modules.users.models import User
from app.modules.categories.models import Category
from app.modules.transactions.models import Transaction
from app.modules.wallets.models import Wallet
from app.modules.budgets.models import Budget
from app.core.security import get_password_hash
from app.core.database import Base

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Data
CATEGORIES = {
    "income": [
        {"name": "Salary", "icon": "Briefcase", "color": "#10b981"},
        {"name": "Freelance", "icon": "Laptop", "color": "#3b82f6"},
        {"name": "Investments", "icon": "TrendingUp", "color": "#8b5cf6"},
        {"name": "Bonus", "icon": "Gift", "color": "#f59e0b"},
    ],
    "expense": [
        {"name": "Food & Dining", "icon": "Utensils", "color": "#ef4444"},
        {"name": "Transportation", "icon": "Car", "color": "#f97316"},
        {"name": "Shopping", "icon": "ShoppingBag", "color": "#ec4899"},
        {"name": "Entertainment", "icon": "Tv", "color": "#8b5cf6"},
        {"name": "Bills & Utilities", "icon": "Receipt", "color": "#06b6d4"},
        {"name": "Healthcare", "icon": "Heart", "color": "#10b981"},
        {"name": "Education", "icon": "BookOpen", "color": "#3b82f6"},
        {"name": "Housing", "icon": "Home", "color": "#6366f1"},
        {"name": "Insurance", "icon": "Shield", "color": "#64748b"},
        {"name": "Personal Care", "icon": "User", "color": "#f472b6"},
    ]
}

DEMO_USERS = [
    {
        "email": "demo@fintrack.com",
        "password": "demo123",
        "full_name": "Demo User",
        "profile": "balanced"
    },
    {
        "email": "john.doe@example.com",
        "password": "password123",
        "full_name": "John Doe",
        "profile": "high_earner"
    },
    {
        "email": "jane.smith@example.com",
        "password": "password123",
        "full_name": "Jane Smith",
        "profile": "budget_conscious"
    }
]

WALLET_TEMPLATES = [
    {"name": "Main Checking", "type": "BANK", "balance": 0, "icon": "Landmark", "color": "#3b82f6"},
    {"name": "Cash Wallet", "type": "CASH", "balance": 0, "icon": "Banknote", "color": "#10b981"},
    {"name": "Citi Credit Card", "type": "CREDIT", "balance": 0, "icon": "CreditCard", "color": "#f43f5e"},
    {"name": "High Yield Savings", "type": "SAVINGS", "balance": 0, "icon": "PiggyBank", "color": "#8b5cf6"},
    {"name": "Investment Portfolio", "type": "INVESTMENT", "balance": 0, "icon": "TrendingUp", "color": "#f59e0b"},
]

TRANSACTION_TEMPLATES = {
    "Food & Dining": [("Starbucks", 5, 15), ("Grocery Store", 50, 200), ("Restaurant", 20, 100), ("Uber Eats", 15, 50)],
    "Transportation": [("Gas Station", 30, 80), ("Uber", 10, 40), ("Train Ticket", 5, 20)],
    "Shopping": [("Amazon", 20, 150), ("Target", 30, 200), ("Clothing Store", 40, 150)],
    "Entertainment": [("Netflix", 15, 15), ("Cinema", 15, 40), ("Spotify", 10, 10)],
    "Bills & Utilities": [("Electric Bill", 60, 150), ("Internet", 50, 90), ("Phone Bill", 40, 80)],
    "Housing": [("Rent/Mortgage", 1200, 2500), ("Maintenance", 50, 200)],
    "Healthcare": [("Pharmacy", 10, 50), ("Doctor Co-pay", 20, 50)],
}

async def get_db():
    async with SessionLocal() as session:
        yield session

async def seed_data():
    # 1. Clear existing data
    async with SessionLocal() as db:
        try:
            print("🌱 Starting seeding...")
            print("🧹 Clearing existing data...")
            
            # Delete in order of dependencies (child first)
            await db.execute(select(Transaction)) # just to check? No, delete
            # SQLAlchmey delete
            from sqlalchemy import delete
            await db.execute(delete(Transaction))
            await db.execute(delete(Budget))
            await db.execute(delete(Wallet))
            await db.execute(delete(Category))
            await db.execute(delete(User))
            await db.commit()
            
            # 2. Categories
            print("📂 Creating categories...")
            cat_map = {}
            for type_, cats in CATEGORIES.items():
                for c in cats:
                    cat = Category(name=c["name"], type=type_, icon=c["icon"], color=c["color"])
                    db.add(cat)
                    cat_map[c["name"]] = cat
            await db.commit()

            income_cats = [c for name, c in cat_map.items() if c.type == 'income']
            
            # 3. Users & Personal Data
            for u_data in DEMO_USERS:
                print(f"👤 Processing {u_data['full_name']}...")
                user = User(
                    email=u_data["email"],
                    hashed_password=get_password_hash(u_data["password"]),
                    full_name=u_data["full_name"],
                    is_active=True
                )
                db.add(user)
                await db.flush() # get ID

                # 4. Wallets
                wallets = {}
                for w_tmpl in WALLET_TEMPLATES:
                    # Adjust initial balance logic? No, let's build it up via transactions
                    wallet = Wallet(
                        user_id=user.id,
                        name=w_tmpl["name"],
                        type=w_tmpl["type"],
                        balance=Decimal("0"), # Will update via transactions
                        icon=w_tmpl["icon"],
                        color=w_tmpl["color"]
                    )
                    db.add(wallet)
                    wallets[wallet.type] = wallet
                await db.flush()

                # 5. Transactions (Simulate 6 months)
                start_date = datetime.now() - timedelta(days=180)
                current_date = start_date
                
                # Initial Balance Setup (Fake previous accumulation)
                wallets["BANK"].balance = Decimal("5000")
                wallets["SAVINGS"].balance = Decimal("10000")
                if "INVESTMENT" in wallets:
                    wallets["INVESTMENT"].balance = Decimal("5000")
                
                txn_count = 0
                
                while current_date <= datetime.now():
                    # A. Salary (1st or 15th)
                    if current_date.day == 1 or current_date.day == 15:
                        amount = Decimal("2500") if u_data["profile"] == "balanced" else Decimal("5000")
                        txn = Transaction(
                            user_id=user.id,
                            wallet_id=wallets["BANK"].id,
                            category_id=cat_map["Salary"].id,
                            amount=amount,
                            description="Paycheck",
                            date=current_date,
                            type="income"
                        )
                        db.add(txn)
                        wallets["BANK"].balance += amount
                        txn_count += 1

                        # B. Monthly Savings Transfer (on the 1st)
                        if current_date.day == 1:
                            transfer_amt = Decimal("500")
                            transfer_id = uuid.uuid4()
                            
                            # Out
                            out_txn = Transaction(
                                id=uuid.uuid4(),
                                user_id=user.id,
                                wallet_id=wallets["BANK"].id,
                                amount=transfer_amt, # Positive amount stored, display logic handles sign
                                description="Transfer to Savings",
                                date=current_date,
                                type="transfer",
                                transfer_id=transfer_id
                            )
                            # In
                            in_txn = Transaction(
                                id=uuid.uuid4(),
                                user_id=user.id,
                                wallet_id=wallets["SAVINGS"].id,
                                amount=transfer_amt,
                                description="Transfer from Checking",
                                date=current_date,
                                type="transfer",
                                transfer_id=transfer_id
                            )
                            db.add(out_txn)
                            db.add(in_txn)
                            wallets["BANK"].balance -= transfer_amt
                            wallets["SAVINGS"].balance += transfer_amt
                            txn_count += 2

                    # C. Daily Expenses
                    if random.random() < 0.7: # 70% chance of expense/day
                        cat_name = random.choice(list(TRANSACTION_TEMPLATES.keys()))
                        item, min_a, max_a = random.choice(TRANSACTION_TEMPLATES[cat_name])
                        amount = Decimal(random.randint(min_a, max_a))
                        
                        # Decide wallet
                        if cat_name in ["Housing", "Bills & Utilities"]:
                            wallet = wallets["BANK"]
                        else:
                            wallet = wallets["CREDIT"] if random.random() < 0.8 else wallets["CASH"]
                        
                        txn = Transaction(
                            user_id=user.id,
                            wallet_id=wallet.id,
                            category_id=cat_map[cat_name].id,
                            amount=amount,
                            description=item,
                            date=current_date + timedelta(hours=random.randint(9, 20)),
                            type="expense"
                        )
                        db.add(txn)
                        wallet.balance -= amount
                        txn_count += 1
                    
                    current_date += timedelta(days=1)

                await db.commit()
                print(f"   - Created {txn_count} transactions")

                # 6. Budgets (Current Month)
                today = datetime.now()
                budget_cats = ["Food & Dining", "Entertainment", "Shopping", "Transportation"]
                for bc in budget_cats:
                    b_amount = Decimal("500") if u_data["profile"] == "balanced" else Decimal("1000")
                    budget = Budget(
                        user_id=user.id,
                        category_id=cat_map[bc].id,
                        amount=b_amount,
                        month=today.month,
                        year=today.year
                    )
                    db.add(budget)
                await db.commit()

            print("✅ Seeding complete!")

        except Exception as e:
            print(f"❌ Error: {e}")
            await db.rollback()
            raise

if __name__ == "__main__":
    asyncio.run(seed_data())
