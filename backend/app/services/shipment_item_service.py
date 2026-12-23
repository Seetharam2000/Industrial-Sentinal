from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.models.shipment_item import ShipmentItem
from app.models.shipment import Shipment
from app.models.product import Product
from app.schemas.shipment_item import (
    ShipmentItemCreate,
    ShipmentItemUpdate,
)


def create_shipment_item(
    db: Session,
    item_data: ShipmentItemCreate,
):
    shipment = db.query(Shipment).filter(
        Shipment.id == item_data.shipment_id
    ).first()

    product = db.query(Product).filter(
        Product.id == item_data.product_id
    ).first()

    if not shipment or not product:
        return None

    item = ShipmentItem(**item_data.model_dump())

    try:
        db.add(item)
        db.commit()
        db.refresh(item)
        return item
    except IntegrityError:
        db.rollback()
        raise


def get_shipment_items(db: Session, shipment_id: int = None):
    query = db.query(ShipmentItem)

    if shipment_id is not None:
        query = query.filter(
            ShipmentItem.shipment_id == shipment_id
        )

    return query.all()


def get_shipment_item_by_id(db: Session, item_id: int):
    return db.query(ShipmentItem).filter(
        ShipmentItem.id == item_id
    ).first()


def update_shipment_item(
    db: Session,
    item_id: int,
    item_data: ShipmentItemUpdate,
):
    item = get_shipment_item_by_id(db, item_id)

    if not item:
        return None

    item.quantity = item_data.quantity

    db.commit()
    db.refresh(item)

    return item


def delete_shipment_item(db: Session, item_id: int):
    item = get_shipment_item_by_id(db, item_id)

    if not item:
        return False

    db.delete(item)
    db.commit()

    return True