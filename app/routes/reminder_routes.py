from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.auth.jwt_handler import get_current_user
from app.models.user_model import User
from app.services.reminder_service import check_for_expiring_products
from app.models.product_model import Product

router = APIRouter(prefix="/reminders", tags=["Reminders"])

@router.get("/expiring-soon")
def get_expiring_products(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Retrieve a list of products belonging to the current user that are expiring within 2 days.
    """
    from datetime import date, timedelta
    today = date.today()
    threshold = today + timedelta(days=2)
    
    # We query items specifically for the current user here
    expiring_items = db.query(Product).filter(
        Product.owner_id == current_user.id,
        Product.expiry_date <= threshold
    ).all()
    
    results = []
    for product in expiring_items:
        days_left = (product.expiry_date - today).days
        message = ""
        if days_left < 0:
            message = "Expired"
        elif days_left == 0:
            message = "Expires today"
        elif days_left == 1:
            message = "Expires tomorrow"
        else:
            message = f"Expires in {days_left} days"
            
        results.append({
            "id": product.id,
            "name": product.name,
            "brand": product.brand,
            "expiry_date": product.expiry_date,
            "days_left": days_left,
            "reminder": message
        })
        
    return sorted(results, key=lambda x: x["days_left"])
