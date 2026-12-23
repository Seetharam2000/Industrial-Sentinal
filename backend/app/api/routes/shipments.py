from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.api.deps import get_db
from app.schemas.shipment import (
    ShipmentCreate,
    ShipmentUpdate,
    ShipmentResponse,
)
from app.services import shipment_service


router = APIRouter(
    prefix="/api/v1/shipments",
    tags=["Shipments"],
)


@router.post("/", response_model=ShipmentResponse, status_code=status.HTTP_201_CREATED)
def create_shipment(
    shipment_data: ShipmentCreate,
    db: Session = Depends(get_db),
):
    try:
        shipment = shipment_service.create_shipment(db, shipment_data)

        if not shipment:
            raise HTTPException(
                status_code=404,
                detail="Supplier not found",
            )

        return shipment

    except IntegrityError:
        raise HTTPException(
            status_code=409,
            detail="Shipment number already exists or data violates a database constraint",
        )


@router.get("/", response_model=list[ShipmentResponse])
def get_shipments(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
):
    return shipment_service.get_shipments(db, skip, limit)


@router.get("/{shipment_id}", response_model=ShipmentResponse)
def get_shipment(
    shipment_id: int,
    db: Session = Depends(get_db),
):
    shipment = shipment_service.get_shipment_by_id(db, shipment_id)

    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found")

    return shipment


@router.put("/{shipment_id}", response_model=ShipmentResponse)
def update_shipment(
    shipment_id: int,
    shipment_data: ShipmentUpdate,
    db: Session = Depends(get_db),
):
    try:
        shipment = shipment_service.update_shipment(
            db, shipment_id, shipment_data
        )

        if not shipment:
            raise HTTPException(status_code=404, detail="Shipment not found")

        return shipment

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    except IntegrityError:
        raise HTTPException(
            status_code=409,
            detail="Shipment number already exists or data violates a database constraint",
        )


@router.delete("/{shipment_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_shipment(
    shipment_id: int,
    db: Session = Depends(get_db),
):
    try:
        deleted = shipment_service.delete_shipment(db, shipment_id)

        if not deleted:
            raise HTTPException(status_code=404, detail="Shipment not found")

    except IntegrityError:
        raise HTTPException(
            status_code=409,
            detail="Cannot delete shipment because it has associated items or events",
        )