
from datetime import datetime

from sqlalchemy import (
    Integer, String, ForeignKey, DateTime, Text, func
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

class ShipmentEvent(Base):
    __tablename__ = "shipment_events"

    id: Mapped[int] = mapped_column(
        Integer, primary_key=True, index=True
    )

    shipment_id: Mapped[int] = mapped_column(
        ForeignKey("shipments.id"), nullable=False
    )

    event_type: Mapped[str] = mapped_column(
        String(100), nullable=False
    )

    location: Mapped[str] = mapped_column(
        String(150), nullable=False
    )

    description: Mapped[str | None] = mapped_column(
        Text, nullable=True
    )

    event_timestamp: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    shipment = relationship(
        "Shipment", back_populates="events"
    )