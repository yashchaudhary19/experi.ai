from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.user_model import User
from app.models.product_model import Product
from app.schemas.product_schema import ProductCreate, ProductResponse
import logging
import traceback
from app.auth.jwt_handler import get_current_user

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/products", tags=["Products"])


@router.post("/", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
def add_product(
    product: ProductCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Add a new product to the current user's inventory."""
    logger.info(f"Adding product for user {current_user.id}: {product.dict()}")
    
    try:
        # Defensive Truncation for database limits
        safe_name = product.name[:100]
        safe_brand = (product.brand[:100]) if product.brand else None
        safe_barcode = (product.barcode[:50]) if product.barcode else None
        safe_category = (product.category[:50]) if product.category else None
        
        new_product = Product(
            name=safe_name,
            brand=safe_brand,
            barcode=safe_barcode,
            expiry_date=product.expiry_date,
            category=safe_category,
            quantity=product.quantity,
            owner_id=current_user.id,
        )
        db.add(new_product)
        db.commit()
        db.refresh(new_product)
        return new_product
    except Exception as e:
        db.rollback()
        error_trace = traceback.format_exc()
        logger.error(f"Database error while adding product:\n{error_trace}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Database error: Could not save product. Please ensure all information is valid. Error: {str(e)[:50]}"
        )


@router.get("/", response_model=List[ProductResponse])
def get_products(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List all products belonging to the current user."""
    products = db.query(Product).filter(Product.owner_id == current_user.id).all()
    return products


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Delete a product by ID (only if the current user owns it)."""
    product = db.query(Product).filter(Product.id == product_id).first()

    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found",
        )

    if product.owner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this product",
        )

    db.delete(product)
    db.commit()
    return None
