from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.core import database, deps
from app.modules.users import models as user_models
from app.modules.reports import weekly_report

router = APIRouter()


@router.get("/preview")
async def preview_weekly_report(
    *,
    db: AsyncSession = Depends(database.get_db),
    current_user: user_models.User = Depends(deps.get_current_active_user),
):
    """Preview the weekly report data for the current user (no email sent)."""
    data = await weekly_report.get_report_preview(db, current_user)
    if not data:
        raise HTTPException(status_code=404, detail="No spending data available for report")
    return data


@router.post("/trigger-weekly")
async def trigger_weekly_report(
    *,
    db: AsyncSession = Depends(database.get_db),
    current_user: user_models.User = Depends(deps.get_current_active_user),
):
    """Manually trigger the weekly report for the current user (sends email)."""
    success = await weekly_report.send_weekly_report_for_user(db, current_user)
    if not success:
        raise HTTPException(
            status_code=400,
            detail="Could not send report. Either no data available or SMTP not configured."
        )
    return {"message": "Weekly report sent successfully", "email": current_user.email}
