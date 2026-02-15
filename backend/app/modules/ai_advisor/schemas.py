from pydantic import BaseModel, Field
from typing import Optional


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=1000, description="User's question about their finances")


class ChatResponse(BaseModel):
    reply: str = Field(..., description="AI-generated response")
    data_context: Optional[dict] = Field(None, description="Structured financial data used to generate the reply")
