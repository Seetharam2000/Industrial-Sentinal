from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.models.shipment_event import ShipmentEvent
from app.models.shipment import Shipment
from app.schemas.shipment_event import (
    ShipmentEventCreate,
    ShipmentEventUpdate,
)


def create_shipment_event(
    db: Session,
    event_data: ShipmentEventCreate,
):
    shipment = db.query(Shipment).filter(
        Shipment.id == event_data.shipment_id
    ).first()

    if not shipment:
        return None

    event = ShipmentEvent(**event_data.model_dump())

    try:
        db.add(event)
        db.commit()
        db.refresh(event)
        return event
    except IntegrityError:
        db.rollback()
        raise


def get_shipment_events(db: Session, shipment_id: int = None):
    query = db.query(ShipmentEvent)

    if shipment_id is not None:
        query = query.filter(
            ShipmentEvent.shipment_id == shipment_id
        )

    return query.order_by(
        ShipmentEvent.event_timestamp.desc()
    ).all()


def get_shipment_event_by_id(db: Session, event_id: int):
    return db.query(ShipmentEvent).filter(
        ShipmentEvent.id == event_id
    ).first()


def update_shipment_event(
    db: Session,
    event_id: int,
    event_data: ShipmentEventUpdate,
):
    event = get_shipment_event_by_id(db, event_id)

    if not event:
        return None

    updates = event_data.model_dump(exclude_unset=True)

    for field in ("event_type", "location"):
        if field in updates and updates[field] is None:
            raise ValueError(f"{field} cannot be null.")

    for field, value in updates.items():
        setattr(event, field, value)

    try:
        db.commit()
        db.refresh(event)
        return event
    except IntegrityError:
        db.rollback()
        raise


def delete_shipment_event(db: Session, event_id: int):
    event = get_shipment_event_by_id(db, event_id)

    if not event:
        return False

    db.delete(event)
    db.commit()

    return True