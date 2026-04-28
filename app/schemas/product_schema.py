from pydantic import BaseModel
from datetime import date
from typing import Optional


class ProductCreate(BaseModel):
    name: str
    brand: Optional[str] = None
    barcode: Optional[str] = None
    expiry_date: date
    category: Optional[str] = None
    quantity: Optional[int] = 1


class ProductResponse(BaseModel):
    id: int
    name: str
    brand: Optional[str] = None
    barcode: Optional[str] = None
    expiry_date: date
    category: Optional[str] = None
    quantity: int
    owner_id: int

    class Config:
        from_attributes = True
