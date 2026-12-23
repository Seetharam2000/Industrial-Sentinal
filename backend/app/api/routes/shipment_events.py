from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.schemas.shipment_event import (
    ShipmentEventCreate,
    ShipmentEventUpdate,
    ShipmentEventResponse,
)
from app.services import shipment_event_service


router = APIRouter(
    prefix="/api/v1/shipment-events",
    tags=["Shipment Events"],
)


@router.post(
    "/",
    response_model=ShipmentEventResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_shipment_event(
    event_data: ShipmentEventCreate,
    db: Session = Depends(get_db),
):
    event = shipment_event_service.create_shipment_event(db, event_data)

    if not event:
        raise HTTPException(
            status_code=404,
            detail="Shipment not found",
        )

    return event


@router.get("/", response_model=list[ShipmentEventResponse])
def get_shipment_events(
    shipment_id: int | None = None,
    db: Session = Depends(get_db),
):
    return shipment_event_service.get_shipment_events(db, shipment_id)


@router.get("/{event_id}", response_model=ShipmentEventResponse)
def get_shipment_event(
    event_id: int,
    db: Session = Depends(get_db),
):
    event = shipment_event_service.get_shipment_event_by_id(db, event_id)

    if not event:
        raise HTTPException(
            status_code=404,
            detail="Shipment event not found",
        )

    return event


@router.put("/{event_id}", response_model=ShipmentEventResponse)
def update_shipment_event(
    event_id: int,
    event_data: ShipmentEventUpdate,
    db: Session = Depends(get_db),
):
    try:
        event = shipment_event_service.update_shipment_event(
            db, event_id, event_data
        )
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    if not event:
        raise HTTPException(
            status_code=404,
            detail="Shipment event not found",
        )

    return event


@router.delete(
    "/{event_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_shipment_event(
    event_id: int,
    db: Session = Depends(get_db),
):
    deleted = shipment_event_service.delete_shipment_event(db, event_id)

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Shipment event not found",
        )