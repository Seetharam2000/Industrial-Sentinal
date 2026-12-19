
from sqlalchemy import Integer, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

class ShipmentItem(Base):
    __tablename__ = "shipment_items"

    id: Mapped[int] = mapped_column(
        Integer, primary_key=True, index=True
    )

    shipment_id: Mapped[int] = mapped_column(
        ForeignKey("shipments.id"), nullable=False
    )

    product_id: Mapped[int] = mapped_column(
        ForeignKey("products.id"), nullable=False
    )

    quantity: Mapped[int] = mapped_column(
        Integer, nullable=False
    )

    shipment = relationship(
        "Shipment", back_populates="items"
    )

    product = relationship(
        "Product", back_populates="shipment_items"
    )