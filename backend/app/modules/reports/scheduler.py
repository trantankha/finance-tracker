import logging
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger

from app.core.config import settings

logger = logging.getLogger(__name__)

scheduler = AsyncIOScheduler()


def setup_scheduler():
    """Configure and start the APScheduler with the weekly report job."""
    if not settings.REPORTS_ENABLED:
        logger.info("Reports scheduler is disabled (REPORTS_ENABLED=False)")
        return

    from app.modules.reports.weekly_report import run_weekly_reports

    # Every Monday at 00:00
    scheduler.add_job(
        run_weekly_reports,
        trigger=CronTrigger(day_of_week="mon", hour=0, minute=0),
        id="weekly_report",
        name="Weekly Financial Report",
        replace_existing=True,
    )

    scheduler.start()
    logger.info("Reports scheduler started — weekly reports will run every Monday at 00:00")


def shutdown_scheduler():
    """Gracefully stop the scheduler."""
    if scheduler.running:
        scheduler.shutdown(wait=False)
        logger.info("Reports scheduler shutdown")
