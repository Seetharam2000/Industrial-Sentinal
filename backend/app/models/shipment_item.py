
from typing import TYPE_CHECKING

from sqlalchemy import (
    Integer,
    ForeignKey,
    CheckConstraint,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


if TYPE_CHECKING:
    from app.models.shipment import Shipment
    from app.models.product import Product


class ShipmentItem(Base):
    __tablename__ = "shipment_items"

    __table_args__ = (
        CheckConstraint(
            "quantity > 0",
            name="ck_shipment_items_quantity_positive",
        ),
        UniqueConstraint(
            "shipment_id",
            "product_id",
            name="uq_shipment_items_shipment_product",
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
    )

    shipment_id: Mapped[int] = mapped_column(
        ForeignKey("shipments.id"),
        nullable=False,
    )

    product_id: Mapped[int] = mapped_column(
        ForeignKey("products.id"),
        nullable=False,
    )

    quantity: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    shipment: Mapped["Shipment"] = relationship(
        back_populates="items",
    )

    product: Mapped["Product"] = relationship(
        back_populates="shipment_items",
    )
