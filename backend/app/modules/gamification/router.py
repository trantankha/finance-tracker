from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core import database, deps
from app.modules.users import models as user_models
from app.modules.gamification import schemas, services

router = APIRouter()


@router.get("/status", response_model=schemas.GamificationStatus)
async def get_gamification_status(
    *,
    db: AsyncSession = Depends(database.get_db),
    current_user: user_models.User = Depends(deps.get_current_active_user),
):
    """Get current user's gamification status: streak info + all badges."""
    return await services.get_gamification_status(db, current_user.id)
