import logging
from datetime import datetime, timedelta
from dataclasses import dataclass

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import SessionLocal
from app.modules.reports.email_service import send_email, render_template
from app.modules.transactions.models import Transaction
from app.modules.categories.models import Category
from app.modules.users.models import User

logger = logging.getLogger(__name__)


@dataclass
class CategorySpending:
    name: str
    this_week: float
    last_week: float
    change: float  # percentage


@dataclass
class WeeklyReportData:
    user_name: str
    user_email: str
    week_label: str
    this_week_total: float
    last_week_total: float
    change_pct: float
    categories: list[CategorySpending]
    spike_categories: list[CategorySpending]


async def _build_report_for_user(db: AsyncSession, user: User) -> WeeklyReportData | None:
    """Build weekly spending comparison data for a single user."""

    now = datetime.now()
    # This week: Mon-Sun of last completed week
    days_since_monday = now.weekday()  # 0=Mon
    this_week_end = now.replace(hour=0, minute=0, second=0, microsecond=0) - timedelta(days=days_since_monday)
    this_week_start = this_week_end - timedelta(days=7)
    last_week_start = this_week_start - timedelta(days=7)
    last_week_end = this_week_start

    # Query spending by category for this week
    this_week_q = select(
        Category.name,
        func.sum(Transaction.amount).label("total")
    ).join(
        Transaction, Category.id == Transaction.category_id
    ).where(
        Transaction.user_id == user.id,
        Transaction.type == "expense",
        Transaction.date >= this_week_start,
        Transaction.date < this_week_end,
    ).group_by(Category.name)

    this_week_result = await db.execute(this_week_q)
    this_week_data = {row.name: float(row.total) for row in this_week_result.all()}

    # Last week
    last_week_q = select(
        Category.name,
        func.sum(Transaction.amount).label("total")
    ).join(
        Transaction, Category.id == Transaction.category_id
    ).where(
        Transaction.user_id == user.id,
        Transaction.type == "expense",
        Transaction.date >= last_week_start,
        Transaction.date < last_week_end,
    ).group_by(Category.name)

    last_week_result = await db.execute(last_week_q)
    last_week_data = {row.name: float(row.total) for row in last_week_result.all()}

    # No data at all — skip this user
    if not this_week_data and not last_week_data:
        return None

    # Compute totals
    this_week_total = sum(this_week_data.values())
    last_week_total = sum(last_week_data.values())

    change_pct = 0.0
    if last_week_total > 0:
        change_pct = ((this_week_total - last_week_total) / last_week_total) * 100

    # Category comparison
    all_cats = set(this_week_data.keys()) | set(last_week_data.keys())
    categories: list[CategorySpending] = []
    spike_categories: list[CategorySpending] = []

    for cat_name in sorted(all_cats):
        tw = this_week_data.get(cat_name, 0.0)
        lw = last_week_data.get(cat_name, 0.0)
        cat_change = ((tw - lw) / lw * 100) if lw > 0 else (100.0 if tw > 0 else 0.0)

        cat = CategorySpending(name=cat_name, this_week=tw, last_week=lw, change=cat_change)
        categories.append(cat)

        # Spike: >30% increase AND at least $10 more
        if cat_change > 30 and (tw - lw) > 10:
            spike_categories.append(cat)

    # Sort by this_week spending descending
    categories.sort(key=lambda c: c.this_week, reverse=True)
    spike_categories.sort(key=lambda c: c.change, reverse=True)

    week_label = f"{this_week_start.strftime('%b %d')} – {(this_week_end - timedelta(days=1)).strftime('%b %d, %Y')}"

    return WeeklyReportData(
        user_name=user.full_name or user.email.split("@")[0],
        user_email=user.email,
        week_label=week_label,
        this_week_total=this_week_total,
        last_week_total=last_week_total,
        change_pct=change_pct,
        categories=categories,
        spike_categories=spike_categories,
    )


async def send_weekly_report_for_user(db: AsyncSession, user: User) -> bool:
    """Build and send a weekly report email for a single user."""
    report = await _build_report_for_user(db, user)
    if not report:
        logger.info(f"No spending data for {user.email}, skipping report")
        return False

    html = render_template(
        "weekly_report.html",
        user_name=report.user_name,
        week_label=report.week_label,
        this_week_total=report.this_week_total,
        last_week_total=report.last_week_total,
        change_pct=report.change_pct,
        categories=[
            {"name": c.name, "this_week": c.this_week, "last_week": c.last_week, "change": c.change}
            for c in report.categories
        ],
        spike_categories=[
            {"name": c.name, "this_week": c.this_week, "last_week": c.last_week, "change": c.change}
            for c in report.spike_categories
        ],
    )

    subject = "📊 Your Weekly Financial Report"
    if report.change_pct < 0:
        subject = f"🎉 You saved {abs(report.change_pct):.0f}% this week!"
    elif report.spike_categories:
        subject = f"⚠️ Spending spikes detected in {len(report.spike_categories)} categories"

    return await send_email(report.user_email, subject, html)


async def run_weekly_reports():
    """Main scheduled job: send weekly reports to all active users."""
    logger.info("Starting weekly report generation...")

    async with SessionLocal() as db:
        result = await db.execute(
            select(User).where(User.is_active == True)
        )
        users = result.scalars().all()

        sent = 0
        skipped = 0
        for user in users:
            success = await send_weekly_report_for_user(db, user)
            if success:
                sent += 1
            else:
                skipped += 1

    logger.info(f"Weekly reports complete: {sent} sent, {skipped} skipped")


async def get_report_preview(db: AsyncSession, user: User) -> dict | None:
    """Preview report data without sending email (for the API endpoint)."""
    report = await _build_report_for_user(db, user)
    if not report:
        return None

    return {
        "week_label": report.week_label,
        "this_week_total": report.this_week_total,
        "last_week_total": report.last_week_total,
        "change_pct": round(report.change_pct, 1),
        "categories": [
            {"name": c.name, "this_week": c.this_week, "last_week": c.last_week, "change": round(c.change, 1)}
            for c in report.categories
        ],
        "spike_categories": [
            {"name": c.name, "change": round(c.change, 1)}
            for c in report.spike_categories
        ],
        "insight": (
            f"Great job! You spent {abs(report.change_pct):.1f}% less than last week."
            if report.change_pct < 0
            else f"Spending increased by {report.change_pct:.1f}% compared to last week."
            if report.change_pct > 0
            else "Spending was the same as last week."
        ),
    }
