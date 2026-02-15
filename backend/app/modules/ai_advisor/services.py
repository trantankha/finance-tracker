import logging
from datetime import datetime, timedelta
from uuid import UUID

import google.generativeai as genai
from sqlalchemy import select, func, desc
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from app.core.config import settings
from app.modules.ai_advisor.schemas import ChatResponse
from app.modules.transactions.models import Transaction
from app.modules.budgets.models import Budget
from app.modules.categories.models import Category

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """You are FinVue AI — a friendly, expert personal finance coach.
You have access to the user's REAL financial data provided below as context.

RULES:
1. Always base your answers on the actual data provided. Never invent numbers.
2. Be concise but insightful. Use specific dollar amounts and percentages when relevant.
3. If the data doesn't contain enough information to answer, say so honestly.
4. Provide actionable advice when appropriate (e.g. "Consider cutting back on X to save Y").
5. Use a warm, encouraging tone. You're a helpful coach, not a judgmental accountant.
6. Format currency as $X,XXX.XX and percentages as X.X%.
7. When comparing periods, clearly state which months you're comparing.
8. Answer in the same language the user asks in.

USER'S FINANCIAL CONTEXT:
---
{context}
---

Answer the user's question based on the context above."""


async def build_financial_context(db: AsyncSession, user_id: UUID) -> dict:
    """Query user's financial data and build a text context for the LLM."""

    now = datetime.now()
    current_month_start = datetime(now.year, now.month, 1)
    
    # Previous month
    if now.month == 1:
        prev_month_start = datetime(now.year - 1, 12, 1)
        prev_month_end = datetime(now.year, 1, 1) - timedelta(seconds=1)
    else:
        prev_month_start = datetime(now.year, now.month - 1, 1)
        prev_month_end = current_month_start - timedelta(seconds=1)

    # --- 1. All-time summary ---
    summary_q = select(
        Transaction.type,
        func.sum(Transaction.amount).label("total"),
        func.count(Transaction.id).label("count")
    ).where(
        Transaction.user_id == user_id
    ).group_by(Transaction.type)

    summary_result = await db.execute(summary_q)
    summary_rows = summary_result.all()

    total_income = 0.0
    total_expenses = 0.0
    income_count = 0
    expense_count = 0

    for row in summary_rows:
        if row.type == "income":
            total_income = float(row.total or 0)
            income_count = row.count
        elif row.type == "expense":
            total_expenses = float(row.total or 0)
            expense_count = row.count

    # --- 2. Current month breakdown by category ---
    current_month_q = select(
        Category.name,
        func.sum(Transaction.amount).label("total"),
        func.count(Transaction.id).label("count")
    ).join(
        Transaction, Category.id == Transaction.category_id
    ).where(
        Transaction.user_id == user_id,
        Transaction.type == "expense",
        Transaction.date >= current_month_start
    ).group_by(Category.name).order_by(desc("total"))

    current_result = await db.execute(current_month_q)
    current_categories = current_result.all()

    # --- 3. Previous month breakdown by category ---
    prev_month_q = select(
        Category.name,
        func.sum(Transaction.amount).label("total"),
        func.count(Transaction.id).label("count")
    ).join(
        Transaction, Category.id == Transaction.category_id
    ).where(
        Transaction.user_id == user_id,
        Transaction.type == "expense",
        Transaction.date >= prev_month_start,
        Transaction.date <= prev_month_end
    ).group_by(Category.name).order_by(desc("total"))

    prev_result = await db.execute(prev_month_q)
    prev_categories = prev_result.all()

    # --- 4. Current month income ---
    current_income_q = select(
        func.sum(Transaction.amount).label("total")
    ).where(
        Transaction.user_id == user_id,
        Transaction.type == "income",
        Transaction.date >= current_month_start
    )
    current_income_result = await db.execute(current_income_q)
    current_month_income = float(current_income_result.scalar() or 0)

    prev_income_q = select(
        func.sum(Transaction.amount).label("total")
    ).where(
        Transaction.user_id == user_id,
        Transaction.type == "income",
        Transaction.date >= prev_month_start,
        Transaction.date <= prev_month_end
    )
    prev_income_result = await db.execute(prev_income_q)
    prev_month_income = float(prev_income_result.scalar() or 0)

    # --- 5. Active budgets for current month ---
    import calendar as cal
    last_day = cal.monthrange(now.year, now.month)[1]
    budget_month_end = datetime(now.year, now.month, last_day, 23, 59, 59)

    budgets_q = select(Budget).options(
        joinedload(Budget.category)
    ).where(
        Budget.user_id == user_id,
        Budget.month == now.month,
        Budget.year == now.year
    )
    budgets_result = await db.execute(budgets_q)
    budgets = budgets_result.scalars().all()

    # Calculate spent per budget category
    budget_spending_q = select(
        Transaction.category_id,
        func.sum(Transaction.amount).label("spent")
    ).where(
        Transaction.user_id == user_id,
        Transaction.type == "expense",
        Transaction.date >= current_month_start,
        Transaction.date <= budget_month_end
    ).group_by(Transaction.category_id)

    budget_spending_result = await db.execute(budget_spending_q)
    spending_map = {row.category_id: float(row.spent) for row in budget_spending_result.all()}

    # --- 6. Recent transactions (last 10) ---
    recent_q = select(Transaction).options(
        joinedload(Transaction.category)
    ).where(
        Transaction.user_id == user_id
    ).order_by(desc(Transaction.date)).limit(10)

    recent_result = await db.execute(recent_q)
    recent_txns = recent_result.scalars().all()

    # --- Build context text ---
    current_month_name = now.strftime("%B %Y")
    prev_month_name = prev_month_start.strftime("%B %Y")

    lines = []
    lines.append(f"Today's date: {now.strftime('%Y-%m-%d')}")
    lines.append(f"")
    lines.append(f"=== ALL-TIME SUMMARY ===")
    lines.append(f"Total Income: ${total_income:,.2f} ({income_count} transactions)")
    lines.append(f"Total Expenses: ${total_expenses:,.2f} ({expense_count} transactions)")
    lines.append(f"Net Balance: ${total_income - total_expenses:,.2f}")
    lines.append(f"")

    lines.append(f"=== {current_month_name.upper()} (CURRENT MONTH) ===")
    lines.append(f"Income this month: ${current_month_income:,.2f}")
    current_total_expense = sum(float(c.total) for c in current_categories)
    lines.append(f"Expenses this month: ${current_total_expense:,.2f}")

    if current_categories:
        lines.append(f"Expense breakdown:")
        for cat in current_categories:
            pct = (float(cat.total) / current_total_expense * 100) if current_total_expense > 0 else 0
            lines.append(f"  - {cat.name}: ${float(cat.total):,.2f} ({pct:.1f}%) [{cat.count} transactions]")

    lines.append(f"")
    lines.append(f"=== {prev_month_name.upper()} (PREVIOUS MONTH) ===")
    lines.append(f"Income last month: ${prev_month_income:,.2f}")
    prev_total_expense = sum(float(c.total) for c in prev_categories)
    lines.append(f"Expenses last month: ${prev_total_expense:,.2f}")

    if prev_categories:
        lines.append(f"Expense breakdown:")
        for cat in prev_categories:
            pct = (float(cat.total) / prev_total_expense * 100) if prev_total_expense > 0 else 0
            lines.append(f"  - {cat.name}: ${float(cat.total):,.2f} ({pct:.1f}%) [{cat.count} transactions]")

    # Month-over-month comparison
    if prev_total_expense > 0:
        change = ((current_total_expense - prev_total_expense) / prev_total_expense) * 100
        lines.append(f"")
        lines.append(f"=== MONTH-OVER-MONTH ===")
        direction = "increased" if change > 0 else "decreased"
        lines.append(f"Total expenses {direction} by {abs(change):.1f}% compared to last month")

    # Budgets
    if budgets:
        lines.append(f"")
        lines.append(f"=== ACTIVE BUDGETS ({current_month_name}) ===")
        for b in budgets:
            spent = spending_map.get(b.category_id, 0.0)
            pct = (spent / float(b.amount) * 100) if float(b.amount) > 0 else 0
            status = "ON TRACK" if pct < 80 else ("WARNING" if pct < 100 else "OVER BUDGET")
            lines.append(f"  - {b.category.name}: ${spent:,.2f} / ${float(b.amount):,.2f} ({pct:.0f}%) [{status}]")

    # Recent transactions
    if recent_txns:
        lines.append(f"")
        lines.append(f"=== RECENT TRANSACTIONS (Last 10) ===")
        for txn in recent_txns:
            cat_name = txn.category.name if txn.category else "Uncategorized"
            sign = "+" if txn.type == "income" else "-"
            lines.append(f"  - {txn.date.strftime('%Y-%m-%d')}: {sign}${float(txn.amount):,.2f} | {txn.description} [{cat_name}]")

    context_text = "\n".join(lines)

    # Build structured data dict for the response
    data_context = {
        "current_month": current_month_name,
        "total_income": total_income,
        "total_expenses": total_expenses,
        "balance": total_income - total_expenses,
        "current_month_expenses": current_total_expense,
        "current_month_income": current_month_income,
        "prev_month_expenses": prev_total_expense,
        "budget_count": len(budgets),
    }

    return {"text": context_text, "structured": data_context}


async def chat_with_advisor(
    db: AsyncSession, user_id: UUID, user_message: str
) -> ChatResponse:
    """Process a user message through the RAG pipeline and return AI response."""

    if not settings.GEMINI_API_KEY:
        return ChatResponse(
            reply="AI advisor is not configured. Please set the GEMINI_API_KEY in your environment.",
            data_context=None,
        )

    # Step 1: Build financial context from DB
    context = await build_financial_context(db, user_id)

    # Step 2: Call Gemini
    try:
        genai.configure(api_key=settings.GEMINI_API_KEY)
        model = genai.GenerativeModel("gemini-2.5-flash")

        prompt = SYSTEM_PROMPT.format(context=context["text"])

        chat = model.start_chat(history=[])
        # Send system context as first message
        response = chat.send_message(
            f"{prompt}\n\nUser question: {user_message}"
        )

        reply_text = response.text.strip()

        return ChatResponse(
            reply=reply_text,
            data_context=context["structured"],
        )

    except Exception as e:
        logger.error(f"Gemini API error: {e}")
        return ChatResponse(
            reply="I'm having trouble connecting to my AI brain right now. Please try again in a moment.",
            data_context=context["structured"],
        )
