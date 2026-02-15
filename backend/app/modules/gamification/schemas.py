from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class BadgeDefinition(BaseModel):
    id: str
    name: str
    description: str
    icon: str
    earned: bool = False
    earned_at: Optional[datetime] = None


class StreakInfo(BaseModel):
    current_streak: int
    longest_streak: int
    last_activity_date: Optional[str] = None


class GamificationStatus(BaseModel):
    streak: StreakInfo
    badges: list[BadgeDefinition]
    new_badges: list[BadgeDefinition] = []  # Newly earned (for confetti trigger)
