import cv2
import numpy as np
import io
from PIL import Image
from pyzbar.pyzbar import decode
import logging

logger = logging.getLogger(__name__)

def detect_barcode(image_bytes: bytes) -> str | None:
    """
    Detects a barcode in the provided image bytes.
    Returns the barcode data (string) if found, otherwise None.
    """
    try:
        # Convert bytes to PIL Image, then to OpenCV format
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        image_np = np.array(image)
        # RGB to BGR for OpenCV
        image_cv = cv2.cvtColor(image_np, cv2.COLOR_RGB2BGR)
        
        # Convert to grayscale for better detection
        gray = cv2.cvtColor(image_cv, cv2.COLOR_BGR2GRAY)
        
        # Decode barcodes
        barcodes = decode(gray)
        
        if not barcodes:
            # Try on original image if grayscale fails
            barcodes = decode(image_cv)
            
        if barcodes:
            # Return the first detected barcode
            barcode_data = barcodes[0].data.decode("utf-8")
            logger.info(f"Barcode detected: {barcode_data}")
            return barcode_data
            
        return None

    except Exception as e:
        logger.error(f"Error during barcode detection: {e}")
        return None
