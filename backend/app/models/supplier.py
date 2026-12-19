
from datetime import datetime

from sqlalchemy import String, Integer, Boolean, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

class Supplier(Base):
    __tablename__ = "suppliers"

    id: Mapped[int] = mapped_column(
        Integer, primary_key=True, index=True
    )

    supplier_code: Mapped[str] = mapped_column(
        String(50), unique=True, nullable=False
    )

    name: Mapped[str] = mapped_column(
        String(150), nullable=False
    )

    country: Mapped[str] = mapped_column(
        String(100), nullable=False
    )

    city: Mapped[str] = mapped_column(
        String(100), nullable=False
    )

    contact_email: Mapped[str] = mapped_column(
        String(150), unique=True, nullable=False
    )

    lead_time_days: Mapped[int] = mapped_column(
        Integer, nullable=False
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean, default=True, nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    products = relationship(
        "Product", back_populates="supplier"
    )

    shipments = relationship(
        "Shipment", back_populates="supplier"
    )