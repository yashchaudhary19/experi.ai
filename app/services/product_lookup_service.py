import httpx
import logging

logger = logging.getLogger(__name__)

OFF_API_URL = "https://world.openfoodfacts.org/api/v0/product/{barcode}.json"

async def lookup_product_by_barcode(barcode: str) -> dict | None:
    """
    Queries OpenFoodFacts API for product information given a barcode.
    Returns a dictionary with product name, brand, and category, or None if not found.
    """
    url = OFF_API_URL.format(barcode=barcode)
    
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(url)
            
            if response.status_code == 200:
                data = response.json()
                if data.get("status") == 1:
                    product = data.get("product", {})
                    return {
                        "name": product.get("product_name", "Unknown Product"),
                        "brand": product.get("brands", "Unknown Brand"),
                        "category": product.get("categories", "Unknown Category"),
                        "barcode": barcode
                    }
                else:
                    logger.info(f"Product with barcode {barcode} not found in OpenFoodFacts.")
            else:
                logger.error(f"OpenFoodFacts API error: {response.status_code}")
                
    except Exception as e:
        logger.error(f"Error during product lookup: {e}")
        
    return None
