from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, status
from typing import Any
from app.auth.jwt_handler import get_current_user
from app.models.user_model import User
from app.database import get_db
from sqlalchemy.orm import Session
from app.models.product_model import Product
from app.services.ocr_service import extract_text_from_image
from app.services.expiry_service import detect_expiry_date
from app.services.barcode_service import detect_barcode
from app.services.product_lookup_service import lookup_product_by_barcode
import logging
from datetime import datetime

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/scan-product", tags=["Product Scanning"])

@router.post("/", status_code=status.HTTP_200_OK)
async def scan_product(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
) -> Any:
    """
    Upload a product packaging image to automatically detect details.
    """
    logger.info(f"Scan request received from user {current_user.id}. File: {file.filename}, Type: {file.content_type}")
    
    if not file.content_type.startswith("image/"):
        logger.warning(f"Invalid file type: {file.content_type}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File must be an image (JPEG, PNG, etc.)"
        )
        
    try:
        image_bytes = await file.read()
        logger.info(f"Read {len(image_bytes)} bytes from upload.")
        
        # 1. Barcode Detection & Product Lookup
        barcode = detect_barcode(image_bytes)
        product_info = None
        if barcode:
            logger.info(f"Barcode detected: {barcode}. Looking up...")
            product_info = await lookup_product_by_barcode(barcode)
            if product_info:
                logger.info(f"Product found via barcode: {product_info.get('name')}")
        else:
            logger.info("No barcode detected in image.")
        
        # 2. OCR & Date Detection
        raw_text_lines = extract_text_from_image(image_bytes)
        detected_expiry = None
        detected_manu = None
        
        if raw_text_lines:
            logger.info(f"OCR extracted {len(raw_text_lines)} lines. Detecting dates...")
            detected_expiry = detect_expiry_date(raw_text_lines)
            detected_manu = detect_manufacture_date(raw_text_lines)
            if detected_expiry:
                logger.info(f"Expiry date detected: {detected_expiry}")
            if detected_manu:
                logger.info(f"Manufacture date detected: {detected_manu}")
        else:
            logger.warning("OCR returned no text.")
        
        # 3. Resolve Product Name
        product_name = product_info.get("name") if product_info else None
        
        # Fallback: If no barcode name, try to use first few words of OCR
        if not product_name and raw_text_lines:
            # Simple heuristic: take the first non-generic line
            for line in raw_text_lines[:5]:
                # Skip lines that are just dates or symbols
                if any(char.isalpha() for char in line) and len(line) > 3 and "mfg" not in line.lower() and "exp" not in line.lower():
                    product_name = line.strip()
                    logger.info(f"Fallback product name from OCR: {product_name}")
                    break
        
        if not product_name and (barcode or detected_expiry):
            product_name = "Scanned Product"
            
        # 4. Combine Results
        response = {
            "product_name": product_name,
            "brand": product_info.get("brand") if product_info else None,
            "category": product_info.get("category") if product_info else None,
            "barcode": barcode,
            "detected_expiry": detected_expiry,
            "manufacture_date": detected_manu,
            "saved_to_inventory": False,
            "editable": True,
            "raw_text": raw_text_lines or []
        }
        
        if product_name or detected_date:
            response["message"] = "Scan successful. Please review and confirm the details."
            logger.info("Scan successful response prepared.")
        else:
            response["message"] = "Nothing detected. Please ensure the barcode and expiry date are clearly visible."
            logger.info("Nothing detected in scan.")
            
        return response

    except Exception as e:
        logger.exception(f"Scan error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while scanning the image: {str(e)}"
        )
