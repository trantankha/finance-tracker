import logging
from datetime import date, timedelta
from uuid import UUID

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.gamification.models import UserStreak, UserBadge
from app.modules.gamification.schemas import BadgeDefinition, StreakInfo, GamificationStatus
from app.modules.transactions.models import Transaction
from app.modules.budgets.models import Budget

logger = logging.getLogger(__name__)

# ─── Badge Definitions ───────────────────────────────────────────────

BADGE_CATALOG: list[dict] = [
    # Streak milestones
    {"id": "streak_3", "name": "Getting Started", "description": "Log transactions 3 days in a row", "icon": "🌱", "check": "streak", "threshold": 3},
    {"id": "streak_7", "name": "Weekly Warrior", "description": "7-day logging streak", "icon": "🔥", "check": "streak", "threshold": 7},
    {"id": "streak_14", "name": "Fortnight Focus", "description": "14-day logging streak", "icon": "⚡", "check": "streak", "threshold": 14},
    {"id": "streak_30", "name": "Monthly Master", "description": "30-day logging streak", "icon": "🏆", "check": "streak", "threshold": 30},
    {"id": "streak_100", "name": "Centurion", "description": "100-day logging streak!", "icon": "💎", "check": "streak", "threshold": 100},
    # Transaction count milestones
    {"id": "txn_10", "name": "First Steps", "description": "Record 10 transactions", "icon": "📝", "check": "txn_count", "threshold": 10},
    {"id": "txn_50", "name": "Diligent Tracker", "description": "Record 50 transactions", "icon": "📊", "check": "txn_count", "threshold": 50},
    {"id": "txn_100", "name": "Data Driven", "description": "Record 100 transactions", "icon": "🎯", "check": "txn_count", "threshold": 100},
    {"id": "txn_500", "name": "Finance Guru", "description": "Record 500 transactions", "icon": "🧙", "check": "txn_count", "threshold": 500},
    # Budget discipline
    {"id": "budget_keeper", "name": "Budget Keeper", "description": "Stay under budget for all categories this month", "icon": "🛡️", "check": "budget_discipline", "threshold": 1},
    # First actions
    {"id": "first_txn", "name": "Welcome!", "description": "Record your first transaction", "icon": "🎉", "check": "txn_count", "threshold": 1},
]


# ─── Streak Logic ────────────────────────────────────────────────────

async def update_streak(db: AsyncSession, user_id: UUID) -> UserStreak:
    """Update user's streak based on today's activity. Idempotent for same-day calls."""
    today = date.today()

    result = await db.execute(
        select(UserStreak).where(UserStreak.user_id == user_id)
    )
    streak = result.scalars().first()

    if not streak:
        streak = UserStreak(
            user_id=user_id,
            current_streak=1,
            longest_streak=1,
            last_activity_date=today,
        )
        db.add(streak)
        await db.commit()
        await db.refresh(streak)
        return streak

    # Already logged today — no change
    if streak.last_activity_date == today:
        return streak

    # Consecutive day — increment
    if streak.last_activity_date == today - timedelta(days=1):
        streak.current_streak += 1
    else:
        # Streak broken — reset to 1
        streak.current_streak = 1

    # Update longest streak record
    if streak.current_streak > streak.longest_streak:
        streak.longest_streak = streak.current_streak

    streak.last_activity_date = today
    await db.commit()
    await db.refresh(streak)
    return streak


# ─── Badge Evaluation ────────────────────────────────────────────────

async def check_and_award_badges(db: AsyncSession, user_id: UUID, streak: UserStreak) -> list[BadgeDefinition]:
    """Evaluate all badge criteria and award any newly earned badges. Returns new badges."""

    # Get existing badges
    result = await db.execute(
        select(UserBadge.badge_id).where(UserBadge.user_id == user_id)
    )
    earned_ids = set(result.scalars().all())

    # Get transaction count
    txn_count_result = await db.execute(
        select(func.count(Transaction.id)).where(Transaction.user_id == user_id)
    )
    txn_count = txn_count_result.scalar() or 0

    # Check budget discipline (all budgets under limit this month)
    budget_discipline = await _check_budget_discipline(db, user_id)

    new_badges: list[BadgeDefinition] = []

    for badge_def in BADGE_CATALOG:
        if badge_def["id"] in earned_ids:
            continue  # Already earned

        earned = False

        if badge_def["check"] == "streak":
            earned = streak.longest_streak >= badge_def["threshold"]
        elif badge_def["check"] == "txn_count":
            earned = txn_count >= badge_def["threshold"]
        elif badge_def["check"] == "budget_discipline":
            earned = budget_discipline

        if earned:
            # Award badge
            new_badge = UserBadge(user_id=user_id, badge_id=badge_def["id"])
            db.add(new_badge)
            new_badges.append(BadgeDefinition(
                id=badge_def["id"],
                name=badge_def["name"],
                description=badge_def["description"],
                icon=badge_def["icon"],
                earned=True,
            ))

    if new_badges:
        await db.commit()
        logger.info(f"User {user_id} earned {len(new_badges)} new badge(s): {[b.id for b in new_badges]}")

    return new_badges


async def _check_budget_discipline(db: AsyncSession, user_id: UUID) -> bool:
    """Check if user is under budget in ALL categories for the current month."""
    from datetime import datetime
    import calendar as cal

    now = datetime.now()
    month_start = datetime(now.year, now.month, 1)
    last_day = cal.monthrange(now.year, now.month)[1]
    month_end = datetime(now.year, now.month, last_day, 23, 59, 59)

    # Get budgets
    budgets_result = await db.execute(
        select(Budget).where(
            Budget.user_id == user_id,
            Budget.month == now.month,
            Budget.year == now.year,
        )
    )
    budgets = budgets_result.scalars().all()

    if not budgets:
        return False  # No budgets set — can't earn this badge

    # Get spending per category
    spending_result = await db.execute(
        select(
            Transaction.category_id,
            func.sum(Transaction.amount).label("spent")
        ).where(
            Transaction.user_id == user_id,
            Transaction.type == "expense",
            Transaction.date >= month_start,
            Transaction.date <= month_end,
        ).group_by(Transaction.category_id)
    )
    spending_map = {row.category_id: float(row.spent) for row in spending_result.all()}

    for budget in budgets:
        spent = spending_map.get(budget.category_id, 0.0)
        if spent > float(budget.amount):
            return False  # Over budget in at least one category

    return True


# ─── Status Retrieval ────────────────────────────────────────────────

async def get_gamification_status(db: AsyncSession, user_id: UUID) -> GamificationStatus:
    """Get full gamification status: streak info + all badges with earned state."""

    # Streak
    streak_result = await db.execute(
        select(UserStreak).where(UserStreak.user_id == user_id)
    )
    streak = streak_result.scalars().first()

    streak_info = StreakInfo(
        current_streak=streak.current_streak if streak else 0,
        longest_streak=streak.longest_streak if streak else 0,
        last_activity_date=str(streak.last_activity_date) if streak and streak.last_activity_date else None,
    )

    # Badges
    badges_result = await db.execute(
        select(UserBadge).where(UserBadge.user_id == user_id)
    )
    earned_badges = badges_result.scalars().all()
    earned_map = {b.badge_id: b.earned_at for b in earned_badges}

    all_badges = []
    for badge_def in BADGE_CATALOG:
        earned_at = earned_map.get(badge_def["id"])
        all_badges.append(BadgeDefinition(
            id=badge_def["id"],
            name=badge_def["name"],
            description=badge_def["description"],
            icon=badge_def["icon"],
            earned=badge_def["id"] in earned_map,
            earned_at=earned_at,
        ))

    return GamificationStatus(streak=streak_info, badges=all_badges)


async def process_gamification(db: AsyncSession, user_id: UUID) -> None:
    """Background task: update streak + check badges after a transaction is created."""
    try:
        streak = await update_streak(db, user_id)
        await check_and_award_badges(db, user_id, streak)
    except Exception as e:
        logger.error(f"Gamification processing error for user {user_id}: {e}")
