from sqlalchemy.orm import Session
from datetime import date, timedelta
from app.models.product_model import Product
import logging

logger = logging.getLogger(__name__)

def check_for_expiring_products(db: Session):
    """
    Checks the database for products expiring today, tomorrow, or in 2 days.
    Returns a list of reminder messages.
    """
    today = date.today()
    threshold = today + timedelta(days=2)
    
    # Query products expiring within the next 2 days
    expiring_products = db.query(Product).filter(
        Product.expiry_date <= threshold
    ).all()
    
    reminders = []
    
    for product in expiring_products:
        days_left = (product.expiry_date - today).days
        
        if days_left < 0:
            message = f"Alert: {product.name} (Brand: {product.brand or 'N/A'}) EXPIRED on {product.expiry_date}!"
        elif days_left == 0:
            message = f"Alert: {product.name} (Brand: {product.brand or 'N/A'}) EXPIRES TODAY!"
        elif days_left == 1:
            message = f"Reminder: {product.name} (Brand: {product.brand or 'N/A'}) expires tomorrow."
        else:
            message = f"Reminder: {product.name} (Brand: {product.brand or 'N/A'}) expires in {days_left} days."
        
        reminders.append({
            "product_id": product.id,
            "product_name": product.name,
            "brand": product.brand,
            "days_left": days_left,
            "message": message
        })
        
        # Log the reminder for background monitoring
        logger.info(message)
        
    return reminders
