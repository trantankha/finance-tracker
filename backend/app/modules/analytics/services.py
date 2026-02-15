from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc, case, and_
from datetime import datetime, timedelta, date
import calendar
from app.modules.transactions import models as transaction_models
from app.modules.categories import models as category_models

async def get_cash_flow_data(db: AsyncSession, user_id: str, month: int = None, year: int = None):
    """
    Generates nodes and links for a Sankey diagram.
    Flow: Income Sources -> Total Income -> Expense Categories & Savings
    """
    now = datetime.now()
    if not month:
        month = now.month
    if not year:
        year = now.year

    # Filter ranges
    _, last_day = calendar.monthrange(year, month)
    start_date = datetime(year, month, 1)
    end_date = datetime(year, month, last_day, 23, 59, 59)

    # 1. Get Income by Category
    income_query = select(
        category_models.Category.name,
        func.sum(transaction_models.Transaction.amount).label("total")
    ).join(
        transaction_models.Transaction, category_models.Category.id == transaction_models.Transaction.category_id
    ).where(
        transaction_models.Transaction.user_id == user_id,
        transaction_models.Transaction.type == "income",
        transaction_models.Transaction.date >= start_date,
        transaction_models.Transaction.date <= end_date
    ).group_by(category_models.Category.name)

    income_result = await db.execute(income_query)
    income_rows = income_result.all()

    # 2. Get Expenses by Category
    expense_query = select(
        category_models.Category.name,
        func.sum(transaction_models.Transaction.amount).label("total")
    ).join(
        transaction_models.Transaction, category_models.Category.id == transaction_models.Transaction.category_id
    ).where(
        transaction_models.Transaction.user_id == user_id,
        transaction_models.Transaction.type == "expense",
        transaction_models.Transaction.date >= start_date,
        transaction_models.Transaction.date <= end_date
    ).group_by(category_models.Category.name)

    expense_result = await db.execute(expense_query)
    expense_rows = expense_result.all()

    # Build Nodes and Links
    nodes = []
    links = []
    node_indices = {}

    def get_node_index(name):
        if name not in node_indices:
            node_indices[name] = len(nodes)
            nodes.append({"id": name})
        return node_indices[name]

    total_income = 0
    total_expenses = 0

    # INCOME -> TOTAL
    center_node = f"Total Income ({month}/{year})"
    
    for row in income_rows:
        amount = float(row.total or 0)
        total_income += amount
        source_idx = get_node_index(row.name or "Uncategorized Income")
        target_idx = get_node_index(center_node)
        links.append({"source": row.name or "Uncategorized Income", "target": center_node, "value": amount})

    # TOTAL -> EXPENSES
    for row in expense_rows:
        amount = float(row.total or 0)
        total_expenses += amount
        source_idx = get_node_index(center_node)
        target_idx = get_node_index(row.name or "Uncategorized Expense")
        links.append({"source": center_node, "target": row.name or "Uncategorized Expense", "value": amount})

    # TOTAL -> SAVINGS (if any)
    # TOTAL -> SAVINGS (if any)
    savings = total_income - total_expenses
    if savings > 0:
        target_name = "Savings & Investments"
        target_idx = get_node_index(target_name)
        links.append({"source": center_node, "target": target_name, "value": savings})
    
    # Check if we have income but no center node link (e.g. no income transactions)
    # If total_income is 0, the chart might look empty.
    
    return {"nodes": nodes, "links": links}

async def get_burn_rate_data(db: AsyncSession, user_id: str):
    """
    Returns daily cumulative spending for the current month vs safe burn line.
    """
    now = datetime.now()
    _, last_day = calendar.monthrange(now.year, now.month)
    start_date = datetime(now.year, now.month, 1)
    
    query = select(
        func.date(transaction_models.Transaction.date).label("txn_date"),
        func.sum(transaction_models.Transaction.amount).label("daily_total")
    ).where(
        transaction_models.Transaction.user_id == user_id,
        transaction_models.Transaction.type == "expense",
        transaction_models.Transaction.date >= start_date
    ).group_by("txn_date").order_by("txn_date")
    
    result = await db.execute(query)
    rows = result.all()
    
    data_points = []
    cumulative = 0
    
    # Create a map for quick lookup
    daily_map = {row.txn_date.strftime("%Y-%m-%d"): float(row.daily_total or 0) for row in rows}
    
    # Iterate through all days up to today (or end of month)
    today_day = now.day
    for day in range(1, today_day + 1):
        date_str = f"{now.year}-{now.month:02d}-{day:02d}"
        amount = daily_map.get(date_str, 0)
        cumulative += amount
        data_points.append({"day": day, "spend": cumulative})
        
    return data_points

async def get_category_trends(db: AsyncSession, user_id: str):
    """
    Compare this month vs last month spending by category.
    """
    now = datetime.now()
    this_month_start = datetime(now.year, now.month, 1)
    
    last_month_end = this_month_start - timedelta(seconds=1)
    last_month_start = datetime(last_month_end.year, last_month_end.month, 1)
    
    def get_monthly_expenses(start, end):
        return select(
            category_models.Category.name,
            func.sum(transaction_models.Transaction.amount).label("total")
        ).join(
            transaction_models.Transaction, category_models.Category.id == transaction_models.Transaction.category_id
        ).where(
            transaction_models.Transaction.user_id == user_id,
            transaction_models.Transaction.type == "expense",
            transaction_models.Transaction.date >= start,
            transaction_models.Transaction.date <= end
        ).group_by(category_models.Category.name)
        
    this_month_res = await db.execute(get_monthly_expenses(this_month_start, now))
    last_month_res = await db.execute(get_monthly_expenses(last_month_start, last_month_end))
    
    this_month_data = {row.name: float(row.total or 0) for row in this_month_res.all()}
    last_month_data = {row.name: float(row.total or 0) for row in last_month_res.all()}
    
    trends = []
    all_categories = set(this_month_data.keys()) | set(last_month_data.keys())
    
    for cat in all_categories:
        current = this_month_data.get(cat, 0.0)
        prev = last_month_data.get(cat, 0.0)
        diff = current - prev
        percent = (diff / prev * 100) if prev > 0 else 100.0 if current > 0 else 0.0
        
        trends.append({
            "category": cat,
            "current": current,
            "previous": prev,
            "percent_change": round(percent, 1)
        })
        
    return sorted(trends, key=lambda x: x["current"], reverse=True)
