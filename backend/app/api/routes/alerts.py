
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.schemas.alert import (
    AlertCreate,
    AlertUpdate,
    AlertResponse,
)
from app.services import alert_service

router = APIRouter(
    prefix="/api/v1/alerts",
    tags=["Alerts"],
)

@router.post(
    "/",
    response_model=AlertResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_alert(
    alert_data: AlertCreate,
    db: Session = Depends(get_db),
):
    alert = alert_service.create_alert(db, alert_data)

    if not alert:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Shipment or supplier not found",
        )

    return alert

@router.get("/", response_model=list[AlertResponse])
def get_alerts(
    severity: Literal["low", "medium", "high", "critical"] | None = None,
    alert_status: Literal["open", "acknowledged", "resolved"] | None = None,
    shipment_id: int | None = None,
    supplier_id: int | None = None,
    db: Session = Depends(get_db),
):
    return alert_service.get_alerts(
        db,
        severity=severity,
        status=alert_status,
        shipment_id=shipment_id,
        supplier_id=supplier_id,
    )

@router.get("/summary")
def get_alert_summary(
    db: Session = Depends(get_db),
):
    return alert_service.get_alert_summary(db)

@router.get("/{alert_id}", response_model=AlertResponse)
def get_alert(
    alert_id: int,
    db: Session = Depends(get_db),
):
    alert = alert_service.get_alert_by_id(db, alert_id)

    if not alert:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Alert not found",
        )

    return alert

@router.patch("/{alert_id}", response_model=AlertResponse)
def update_alert(
    alert_id: int,
    alert_data: AlertUpdate,
    db: Session = Depends(get_db),
):
    try:
        alert = alert_service.update_alert(
            db,
            alert_id,
            alert_data,
        )
    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        )

    if not alert:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Alert not found",
        )

    return alert