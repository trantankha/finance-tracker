from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from typing import Any

from app.core import deps
from app.modules.users import models as user_models
from app.modules.ocr import schemas, services

router = APIRouter()

ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/png", "image/webp"}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB


@router.post("/scan-receipt", response_model=schemas.ReceiptScanResponse)
async def scan_receipt(
    file: UploadFile = File(..., description="Receipt image (JPEG, PNG, or WebP)"),
    current_user: user_models.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Upload a receipt image and extract transaction data using OCR + AI.

    Returns structured data: date, amount, merchant, description.
    """
    # Validate content type
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=422,
            detail=f"Invalid file type '{file.content_type}'. Allowed: JPEG, PNG, WebP.",
        )

    # Read file bytes
    image_bytes = await file.read()

    # Validate file size
    if len(image_bytes) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=422,
            detail=f"File too large ({len(image_bytes)} bytes). Maximum size: 10MB.",
        )

    if len(image_bytes) == 0:
        raise HTTPException(status_code=422, detail="Empty file uploaded.")

    # Process the receipt
    result = await services.scan_receipt(image_bytes)
    return result
