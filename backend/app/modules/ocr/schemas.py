from pydantic import BaseModel, Field
from typing import Optional


class ReceiptScanResponse(BaseModel):
    """Structured response from receipt scanning."""
    date: Optional[str] = Field(None, description="ISO date string (YYYY-MM-DD)")
    amount: Optional[float] = Field(None, description="Total amount extracted")
    merchant: Optional[str] = Field(None, description="Store/merchant name")
    description: Optional[str] = Field(None, description="Generated transaction description")
    raw_text: str = Field(default="", description="Raw OCR text for debugging")
    confidence: float = Field(default=0.0, ge=0.0, le=1.0, description="Parsing confidence score")
