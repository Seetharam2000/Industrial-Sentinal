
from datetime import date, datetime
from typing import TYPE_CHECKING

from sqlalchemy import (
    String,
    Integer,
    ForeignKey,
    Date,
    DateTime,
    CheckConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


if TYPE_CHECKING:
    from app.models.supplier import Supplier
    from app.models.shipment_item import ShipmentItem
    from app.models.shipment_event import ShipmentEvent


class Shipment(Base):
    __tablename__ = "shipments"

    __table_args__ = (
        CheckConstraint(
            "expected_delivery_date >= departure_date",
            name="ck_shipments_expected_date_valid",
        ),
        CheckConstraint(
            "actual_delivery_date IS NULL OR actual_delivery_date >= departure_date",
            name="ck_shipments_actual_date_valid",
        ),
        CheckConstraint(
            "status IN ('pending', 'in_transit', 'delayed', 'delivered', 'cancelled')",
            name="ck_shipments_status_valid",
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
    )

    shipment_number: Mapped[str] = mapped_column(
        String(50),
        unique=True,
        nullable=False,
    )

    supplier_id: Mapped[int] = mapped_column(
        ForeignKey("suppliers.id"),
        nullable=False,
    )

    origin: Mapped[str] = mapped_column(
        String(150),
        nullable=False,
    )

    destination: Mapped[str] = mapped_column(
        String(150),
        nullable=False,
    )

    departure_date: Mapped[date] = mapped_column(
        Date,
        nullable=False,
    )

    expected_delivery_date: Mapped[date] = mapped_column(
        Date,
        nullable=False,
    )

    actual_delivery_date: Mapped[date | None] = mapped_column(
        Date,
        nullable=True,
    )

    status: Mapped[str] = mapped_column(
        String(50),
        default="pending",
        nullable=False,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    supplier: Mapped["Supplier"] = relationship(
        back_populates="shipments",
    )

    items: Mapped[list["ShipmentItem"]] = relationship(
        back_populates="shipment",
    )

    events: Mapped[list["ShipmentEvent"]] = relationship(
        back_populates="shipment",
    )
