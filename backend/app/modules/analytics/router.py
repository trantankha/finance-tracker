from typing import List, Any
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc, case
from datetime import datetime, timedelta
import calendar

from app.core import database, deps
from app.modules.transactions import models as transaction_models
from app.modules.categories import models as category_models
from app.modules.users import models as user_models
from app.modules.analytics import schemas, services

router = APIRouter()

@router.get("/", response_model=schemas.AnalyticsResponse)
async def get_analytics(
    db: AsyncSession = Depends(database.get_db),
    current_user: user_models.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Get all analytics data: summary, category breakdown, and monthly trend.
    """
    
    # 1. Summary Stats
    summary_query = select(
        transaction_models.Transaction.type,
        func.sum(transaction_models.Transaction.amount).label("total")
    ).where(
        transaction_models.Transaction.user_id == current_user.id
    ).group_by(transaction_models.Transaction.type)
    
    summary_result = await db.execute(summary_query)
    summary_data = summary_result.all()
    
    total_income = 0.0
    total_expenses = 0.0
    
    for row in summary_data:
        if row.type == "income":
            total_income = float(row.total or 0)
        elif row.type == "expense":
            total_expenses = float(row.total or 0)
            
    balance = total_income - total_expenses
    
    # 2. Category Breakdown (Expenses only)
    category_query = select(
        category_models.Category.name,
        category_models.Category.color,
        func.sum(transaction_models.Transaction.amount).label("total")
    ).join(
        transaction_models.Transaction, category_models.Category.id == transaction_models.Transaction.category_id
    ).where(
        transaction_models.Transaction.user_id == current_user.id,
        transaction_models.Transaction.type == "expense"
    ).group_by(
        category_models.Category.name,
        category_models.Category.color
    ).order_by(desc("total"))
    
    category_result = await db.execute(category_query)
    category_rows = category_result.all()
    
    category_breakdown = []
    total_expense_breakdown = sum(float(row.total or 0) for row in category_rows)
    
    for row in category_rows:
        amount = float(row.total or 0)
        percentage = (amount / total_expense_breakdown * 100) if total_expense_breakdown > 0 else 0
        category_breakdown.append(schemas.CategoryBreakdownItem(
            category_name=row.name,
            amount=amount,
            percentage=round(percentage, 1),
            color=row.color
        ))
        
    # 3. Monthly Trend (Last 6 months)
    # Using Python aggregation for simplicity with dates
    today = datetime.now()
    six_months_ago = today - timedelta(days=180)
    
    trend_query = select(transaction_models.Transaction).where(
        transaction_models.Transaction.user_id == current_user.id,
        transaction_models.Transaction.date >= six_months_ago
    ).order_by(transaction_models.Transaction.date)
    
    trend_result = await db.execute(trend_query)
    transactions = trend_result.scalars().all()
    
    monthly_data = {}
    
    for txn in transactions:
        month_key = txn.date.strftime("%b") # Jan, Feb, etc.
        if month_key not in monthly_data:
            monthly_data[month_key] = {"income": 0.0, "expense": 0.0}
        
        if txn.type == "income":
            monthly_data[month_key]["income"] += float(txn.amount)
        elif txn.type == "expense":
            monthly_data[month_key]["expense"] += float(txn.amount)
            
    monthly_trend = []
    # Ensure order (this is a simple way, could be improved)
    # Iterate through last 6 months to ensure order
    for i in range(5, -1, -1):
        d = today - timedelta(days=i*30) 
        month_name = d.strftime("%b")
        if month_name in monthly_data:
            monthly_trend.append(schemas.MonthlyTrendItem(
                month=month_name,
                income=monthly_data[month_name]["income"],
                expense=monthly_data[month_name]["expense"]
            ))
        elif month_name not in [m.month for m in monthly_trend]: # Avoid duplicates if iterating by days is imprecise
             monthly_trend.append(schemas.MonthlyTrendItem(
                month=month_name,
                income=0.0,
                expense=0.0
            ))
            
    # Dedup and limit to exactly what we found if the loop logic is fuzzy, 
    # but actually better to just map the transactions we found if they are ordered by date.
    # Re-doing the list construction to be more robust:
    
    monthly_trend_final = []
    seen_months = []
    
    # We want strict calendar order.
    # Let's rely on the sorted transactions.
    
    temp_trend = {}
    for txn in transactions:
        m = txn.date.strftime("%b")
        if m not in temp_trend:
             temp_trend[m] = {"income": 0.0, "expense": 0.0, "sort_key": txn.date}
        
        if txn.type == "income":
             temp_trend[m]["income"] += float(txn.amount)
        elif txn.type == "expense":
             temp_trend[m]["expense"] += float(txn.amount)
             
    # Sort by the stored sort_key (first date encountered in that month)
    sorted_months = sorted(temp_trend.items(), key=lambda item: item[1]["sort_key"])
    
    for month, data in sorted_months:
        monthly_trend_final.append(schemas.MonthlyTrendItem(
            month=month,
            income=data["income"],
            expense=data["expense"]
        ))
    
    return schemas.AnalyticsResponse(
        summary=schemas.SummaryStats(
            total_income=total_income,
            total_expenses=total_expenses,
            balance=balance
        ),
        category_breakdown=category_breakdown,
        monthly_trend=monthly_trend_final
    )

@router.get("/cash-flow", response_model=schemas.CashFlowResponse)
async def get_cash_flow(
    db: AsyncSession = Depends(database.get_db),
    current_user: user_models.User = Depends(deps.get_current_active_user),
):
    """
    Get data for Sankey diagram (Cash Flow).
    """
    return await services.get_cash_flow_data(db, str(current_user.id))

@router.get("/trends", response_model=List[schemas.FinancialTrendItem])
async def get_trends(
    db: AsyncSession = Depends(database.get_db),
    current_user: user_models.User = Depends(deps.get_current_active_user),
):
    """
    Get Month-over-Month category spending trends.
    """
    trends = await services.get_category_trends(db, str(current_user.id))
    # Convert dicts to Pydantic models
    return [schemas.FinancialTrendItem(**t) for t in trends]

@router.get("/burn-rate", response_model=List[schemas.BurnRatePoint])
async def get_burn_rate(
    db: AsyncSession = Depends(database.get_db),
    current_user: user_models.User = Depends(deps.get_current_active_user),
):
    """
    Get daily cumulative spending for the current month.
    """
    points = await services.get_burn_rate_data(db, str(current_user.id))
    return [schemas.BurnRatePoint(**p) for p in points]
