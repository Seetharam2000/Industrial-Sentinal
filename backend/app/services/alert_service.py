
from datetime import datetime, timezone

from sqlalchemy import func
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

def get_alert_summary(db: Session):
    total_alerts = (
        db.query(func.count(Alert.id)).scalar() or 0
    )

    status_counts = (
        db.query(Alert.status, func.count(Alert.id))
        .group_by(Alert.status)
        .all()
    )

    severity_counts = (
        db.query(Alert.severity, func.count(Alert.id))
        .group_by(Alert.severity)
        .all()
    )

    status_summary = {
        "open": 0,
        "acknowledged": 0,
        "resolved": 0,
    }

    severity_summary = {
        "low": 0,
        "medium": 0,
        "high": 0,
        "critical": 0,
    }

    for alert_status, count in status_counts:
        status_summary[alert_status] = count

    for severity, count in severity_counts:
        severity_summary[severity] = count

    critical_open_alerts = (
        db.query(func.count(Alert.id))
        .filter(
            Alert.severity == "critical",
            Alert.status == "open",
        )
        .scalar() or 0
    )

    return {
        "total_alerts": total_alerts,
        "status_breakdown": status_summary,
        "severity_breakdown": severity_summary,
        "active_alerts": (
            status_summary["open"]
            + status_summary["acknowledged"]
        ),
        "critical_open_alerts": critical_open_alerts,
    }