import io
import re
import json
import logging
from typing import Optional

from PIL import Image, ImageFilter, ImageEnhance

from app.core.config import settings
from app.modules.ocr.schemas import ReceiptScanResponse

logger = logging.getLogger(__name__)


def preprocess_image(image_bytes: bytes) -> Image.Image:
    """Preprocess image for better OCR accuracy."""
    image = Image.open(io.BytesIO(image_bytes))

    # Convert to RGB if necessary (handle RGBA, palette modes)
    if image.mode != "RGB":
        image = image.convert("RGB")

    # Convert to grayscale for OCR
    image = image.convert("L")

    # Enhance contrast
    enhancer = ImageEnhance.Contrast(image)
    image = enhancer.enhance(2.0)

    # Sharpen
    image = image.filter(ImageFilter.SHARPEN)

    # Resize if too small (improve OCR on low-res images)
    min_width = 1000
    if image.width < min_width:
        ratio = min_width / image.width
        new_size = (int(image.width * ratio), int(image.height * ratio))
        image = image.resize(new_size, Image.LANCZOS)

    return image


def extract_text_ocr(image: Image.Image) -> str:
    """Extract text from image using Tesseract OCR."""
    try:
        import pytesseract
        text = pytesseract.image_to_string(image, lang="eng+vie")
        return text.strip()
    except ImportError:
        logger.warning("pytesseract not installed, skipping OCR stage")
        return ""
    except Exception as e:
        logger.error(f"Tesseract OCR failed: {e}")
        return ""


async def parse_with_gemini(
    raw_text: str,
    image_bytes: Optional[bytes] = None,
) -> ReceiptScanResponse:
    """Use Gemini Flash to intelligently parse receipt text into structured data."""
    try:
        import google.generativeai as genai

        genai.configure(api_key=settings.GEMINI_API_KEY)
        model = genai.GenerativeModel("gemini-2.5-flash")

        prompt = """You are a receipt parser. Analyze the following receipt text (and/or image) 
and extract structured data. Return ONLY a valid JSON object with these fields:
- "date": ISO date string (YYYY-MM-DD) or null if not found
- "amount": total amount as a number (float) or null if not found. Look for "TOTAL", "TỔNG", "Grand Total", etc.
- "merchant": store/merchant name as string or null if not found
- "description": a short, human-readable description for a finance tracker (e.g. "Groceries at Vinmart") or null
- "confidence": a float 0.0-1.0 indicating how confident you are in the extraction

Receipt text:
---
{text}
---

Return ONLY the JSON object, no markdown, no explanation."""

        parts = [prompt.format(text=raw_text if raw_text else "(no text extracted, analyze image only)")]

        # If we have image bytes, also send the image for vision analysis
        if image_bytes:
            image = Image.open(io.BytesIO(image_bytes))
            parts.append(image)

        response = model.generate_content(parts)

        # Parse JSON from response
        response_text = response.text.strip()
        # Remove markdown code fences if present
        if response_text.startswith("```"):
            response_text = re.sub(r"^```(?:json)?\s*", "", response_text)
            response_text = re.sub(r"\s*```$", "", response_text)

        parsed = json.loads(response_text)

        return ReceiptScanResponse(
            date=parsed.get("date"),
            amount=parsed.get("amount"),
            merchant=parsed.get("merchant"),
            description=parsed.get("description"),
            raw_text=raw_text,
            confidence=parsed.get("confidence", 0.8),
        )

    except ImportError:
        logger.warning("google-generativeai not installed")
        raise
    except Exception as e:
        logger.error(f"Gemini parsing failed: {e}")
        raise


def parse_with_regex(raw_text: str) -> ReceiptScanResponse:
    """Fallback: parse receipt text using regex patterns."""
    amount: Optional[float] = None
    date: Optional[str] = None
    merchant: Optional[str] = None

    # Extract amount — look for TOTAL patterns
    amount_patterns = [
        r"(?:TOTAL|TỔNG|Grand\s*Total|Amount\s*Due|THANH\s*TOÁN)[:\s]*[\$₫]?\s*([\d,]+\.?\d*)",
        r"[\$₫]\s*([\d,]+\.?\d*)",
        r"([\d,]+\.?\d*)\s*(?:VND|USD|đ)",
    ]
    for pattern in amount_patterns:
        match = re.search(pattern, raw_text, re.IGNORECASE)
        if match:
            amount_str = match.group(1).replace(",", "")
            try:
                amount = float(amount_str)
                break
            except ValueError:
                continue

    # Extract date
    date_patterns = [
        r"(\d{4}[-/]\d{2}[-/]\d{2})",
        r"(\d{2}[-/]\d{2}[-/]\d{4})",
        r"(\d{2}[-/]\d{2}[-/]\d{2})",
    ]
    for pattern in date_patterns:
        match = re.search(pattern, raw_text)
        if match:
            date = match.group(1)
            # Normalize to YYYY-MM-DD
            parts = re.split(r"[-/]", date)
            if len(parts) == 3:
                if len(parts[0]) == 4:
                    date = f"{parts[0]}-{parts[1]}-{parts[2]}"
                elif len(parts[2]) == 4:
                    date = f"{parts[2]}-{parts[1]}-{parts[0]}"
                elif len(parts[2]) == 2:
                    date = f"20{parts[2]}-{parts[1]}-{parts[0]}"
            break

    # Extract merchant (usually first non-empty line)
    lines = [line.strip() for line in raw_text.split("\n") if line.strip()]
    if lines:
        merchant = lines[0]

    description = f"Purchase at {merchant}" if merchant else "Receipt scan"

    return ReceiptScanResponse(
        date=date,
        amount=amount,
        merchant=merchant,
        description=description,
        raw_text=raw_text,
        confidence=0.3,
    )


async def scan_receipt(image_bytes: bytes) -> ReceiptScanResponse:
    """Main pipeline: preprocess → OCR → AI parse (with regex fallback)."""
    # Stage 1: Preprocess & OCR
    processed_image = preprocess_image(image_bytes)
    raw_text = extract_text_ocr(processed_image)

    # Stage 2: AI Parse with Gemini (preferred)
    if settings.GEMINI_API_KEY:
        try:
            result = await parse_with_gemini(raw_text, image_bytes)
            return result
        except Exception:
            logger.warning("Gemini failed, falling back to regex parsing")

    # Stage 3: Regex fallback
    if raw_text:
        return parse_with_regex(raw_text)

    # If no text at all and no Gemini, return empty result
    return ReceiptScanResponse(
        raw_text="",
        confidence=0.0,
        description="Could not extract data from receipt",
    )
