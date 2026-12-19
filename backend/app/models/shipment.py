
from datetime import date, datetime

from sqlalchemy import (
    String, Integer, ForeignKey, Date, DateTime, func
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

class Shipment(Base):
    __tablename__ = "shipments"

    id: Mapped[int] = mapped_column(
        Integer, primary_key=True, index=True
    )

    shipment_number: Mapped[str] = mapped_column(
        String(50), unique=True, nullable=False
    )

    supplier_id: Mapped[int] = mapped_column(
        ForeignKey("suppliers.id"), nullable=False
    )

    origin: Mapped[str] = mapped_column(
        String(150), nullable=False
    )

    destination: Mapped[str] = mapped_column(
        String(150), nullable=False
    )

    departure_date: Mapped[date] = mapped_column(
        Date, nullable=False
    )

    expected_delivery_date: Mapped[date] = mapped_column(
        Date, nullable=False
    )

    actual_delivery_date: Mapped[date | None] = mapped_column(
        Date, nullable=True
    )

    status: Mapped[str] = mapped_column(
        String(50), default="pending", nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    supplier = relationship(
        "Supplier", back_populates="shipments"
    )

    items = relationship(
        "ShipmentItem", back_populates="shipment"
    )

    events = relationship(
        "ShipmentEvent", back_populates="shipment"
    )