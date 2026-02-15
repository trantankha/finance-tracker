from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core import database, deps
from app.modules.users import models as user_models
from app.modules.ai_advisor import schemas, services

router = APIRouter()


@router.post("/chat", response_model=schemas.ChatResponse)
async def chat_with_advisor(
    *,
    db: AsyncSession = Depends(database.get_db),
    chat_in: schemas.ChatRequest,
    current_user: user_models.User = Depends(deps.get_current_active_user),
):
    """
    Chat with the AI Financial Coach.
    The AI will answer questions based on the user's real financial data.
    """
    return await services.chat_with_advisor(db, current_user.id, chat_in.message)
