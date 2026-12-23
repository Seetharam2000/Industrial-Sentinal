from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.models.shipment import Shipment
from app.models.supplier import Supplier
from app.schemas.shipment import ShipmentCreate, ShipmentUpdate


def create_shipment(db: Session, shipment_data: ShipmentCreate):
    # Check whether the supplier exists
    supplier = db.query(Supplier).filter(
        Supplier.id == shipment_data.supplier_id
    ).first()

    if not supplier:
        return None

    shipment = Shipment(**shipment_data.model_dump())

    try:
        db.add(shipment)
        db.commit()
        db.refresh(shipment)
        return shipment
    except IntegrityError:
        db.rollback()
        raise


def get_shipments(db: Session, skip: int = 0, limit: int = 100):
    return (
        db.query(Shipment)
        .offset(skip)
        .limit(limit)
        .all()
    )


def get_shipment_by_id(db: Session, shipment_id: int):
    return db.query(Shipment).filter(
        Shipment.id == shipment_id
    ).first()


def update_shipment(
    db: Session,
    shipment_id: int,
    shipment_data: ShipmentUpdate
):
    shipment = get_shipment_by_id(db, shipment_id)

    if not shipment:
        return None

    updates = shipment_data.model_dump(exclude_unset=True)

    # Prevent null values for required fields
    required_fields = {
        "shipment_number",
        "supplier_id",
        "origin",
        "destination",
        "departure_date",
        "expected_delivery_date",
        "status",
    }

    for field in required_fields:
        if field in updates and updates[field] is None:
            raise ValueError(f"{field} cannot be null.")

    # Validate supplier if it is being changed
    if "supplier_id" in updates:
        supplier = db.query(Supplier).filter(
            Supplier.id == updates["supplier_id"]
        ).first()

        if not supplier:
            raise ValueError("Supplier does not exist.")

    # Validate dates using the final combined values
    departure_date = updates.get(
        "departure_date", shipment.departure_date
    )
    expected_date = updates.get(
        "expected_delivery_date", shipment.expected_delivery_date
    )
    actual_date = updates.get(
        "actual_delivery_date", shipment.actual_delivery_date
    )

    if expected_date < departure_date:
        raise ValueError(
            "Expected delivery date cannot precede departure date."
        )

    if actual_date is not None and actual_date < departure_date:
        raise ValueError(
            "Actual delivery date cannot precede departure date."
        )

    for field, value in updates.items():
        setattr(shipment, field, value)

    try:
        db.commit()
        db.refresh(shipment)
        return shipment
    except IntegrityError:
        db.rollback()
        raise


def delete_shipment(db: Session, shipment_id: int):
    shipment = get_shipment_by_id(db, shipment_id)

    if not shipment:
        return False

    try:
        db.delete(shipment)
        db.commit()
        return True
    except IntegrityError:
        db.rollback()
        raise