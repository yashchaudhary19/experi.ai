from sqlalchemy import Column, Integer, String, Date, ForeignKey
from app.database import Base


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String(100), nullable=False)
    brand = Column(String(100), nullable=True)
    barcode = Column(String(50), nullable=True)
    expiry_date = Column(Date, nullable=False)
    category = Column(String(50), nullable=True)
    quantity = Column(Integer, default=1)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False)
