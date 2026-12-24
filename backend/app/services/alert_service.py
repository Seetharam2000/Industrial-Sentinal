
from datetime import datetime, timezone

from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.models.alert import Alert
from app.models.shipment import Shipment
from app.models.supplier import Supplier
from app.schemas.alert import AlertCreate, AlertUpdate


def create_alert(db: Session, alert_data: AlertCreate):
    data = alert_data.model_dump()

    if data["shipment_id"] is not None:
        target = db.query(Shipment).filter(
            Shipment.id == data["shipment_id"]
        ).first()
    else:
        target = db.query(Supplier).filter(
            Supplier.id == data["supplier_id"]
        ).first()

    if not target:
        return None

    alert = Alert(**data)

    try:
        db.add(alert)
        db.commit()
        db.refresh(alert)
        return alert
    except IntegrityError:
        db.rollback()
        raise


def get_alerts(
    db: Session,
    severity: str = None,
    status: str = None,
    shipment_id: int = None,
    supplier_id: int = None,
):
    query = db.query(Alert)

    if severity is not None:
        query = query.filter(Alert.severity == severity)

    if status is not None:
        query = query.filter(Alert.status == status)

    if shipment_id is not None:
        query = query.filter(Alert.shipment_id == shipment_id)

    if supplier_id is not None:
        query = query.filter(Alert.supplier_id == supplier_id)

    return query.order_by(Alert.created_at.desc()).all()


def get_alert_by_id(db: Session, alert_id: int):
    return db.query(Alert).filter(
        Alert.id == alert_id
    ).first()


def update_alert(
    db: Session,
    alert_id: int,
    alert_data: AlertUpdate,
):
    alert = get_alert_by_id(db, alert_id)

    if not alert:
        return None

    if alert.status == "resolved":
        raise ValueError("A resolved alert cannot be updated.")

    new_status = alert_data.status

    if new_status == "acknowledged":
        if alert.status == "acknowledged":
            raise ValueError("Alert is already acknowledged.")

        alert.acknowledged_at = datetime.now(timezone.utc)

    elif new_status == "resolved":
        alert.resolved_at = datetime.now(timezone.utc)

    alert.status = new_status

    try:
        db.commit()
        db.refresh(alert)
        return alert
    except IntegrityError:
        db.rollback()
        raise
