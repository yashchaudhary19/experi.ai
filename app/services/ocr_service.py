import logging
import os
import requests
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger(__name__)

# OCR.space API configuration
OCR_API_URL = "https://api.ocr.space/parse/image"
OCR_API_KEY = os.getenv("OCR_API_KEY", "helloworld")

def extract_text_from_image(image_bytes: bytes) -> list[str]:
    """
    Uses OCR.space API to extract text from image bytes.
    Ref: https://ocr.space/OCRAPI
    """
    try:
        logger.info(f"Starting OCR.space processing for image ({len(image_bytes)} bytes)")
        
        payload = {
            "apikey": OCR_API_KEY,
            "language": "eng",
            "isOverlayRequired": False,
            "detectOrientation": True,
            "scale": True,
            "OCREngine": 2 # Engine 2 is often better for labels/photos
        }

        files = {
            "file": ("image.jpg", image_bytes, "image/jpeg")
        }

        response = requests.post(OCR_API_URL, data=payload, files=files, timeout=30)
        response.raise_for_status()
        
        result = response.json()
        
        if result.get("OCRExitCode") != 1:
            error_msg = result.get("ErrorMessage", "Unknown OCR error")
            logger.error(f"OCR.space API Error: {error_msg}")
            return []

        all_text_lines = []
        parsed_results = result.get("ParsedResults", [])
        
        for res in parsed_results:
            text = res.get("ParsedText", "")
            if text:
                # OCR.space returns a single string with newlines
                lines = [line.strip() for line in text.split('\r\n') if line.strip()]
                all_text_lines.extend(lines)

        # Cleanup and unique lines
        unique_lines = list(dict.fromkeys([line for line in all_text_lines if line]))
        logger.info(f"Final OCR result: {len(unique_lines)} lines extracted via OCR.space.")
        return unique_lines

    except Exception as e:
        logger.error(f"Error during OCR.space processing: {e}", exc_info=True)
        return []
