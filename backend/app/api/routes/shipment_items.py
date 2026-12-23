from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.api.deps import get_db
from app.schemas.shipment_item import (
    ShipmentItemCreate,
    ShipmentItemUpdate,
    ShipmentItemResponse,
)
from app.services import shipment_item_service


router = APIRouter(
    prefix="/api/v1/shipment-items",
    tags=["Shipment Items"],
)


@router.post("/", response_model=ShipmentItemResponse, status_code=status.HTTP_201_CREATED)
def create_shipment_item(
    item_data: ShipmentItemCreate,
    db: Session = Depends(get_db),
):
    try:
        item = shipment_item_service.create_shipment_item(db, item_data)

        if not item:
            raise HTTPException(
                status_code=404,
                detail="Shipment or product not found",
            )

        return item

    except IntegrityError:
        raise HTTPException(
            status_code=409,
            detail="Product already exists in this shipment or database constraint violated",
        )


@router.get("/", response_model=list[ShipmentItemResponse])
def get_shipment_items(
    shipment_id: int | None = None,
    db: Session = Depends(get_db),
):
    return shipment_item_service.get_shipment_items(db, shipment_id)


@router.get("/{item_id}", response_model=ShipmentItemResponse)
def get_shipment_item(
    item_id: int,
    db: Session = Depends(get_db),
):
    item = shipment_item_service.get_shipment_item_by_id(db, item_id)

    if not item:
        raise HTTPException(status_code=404, detail="Shipment item not found")

    return item


@router.put("/{item_id}", response_model=ShipmentItemResponse)
def update_shipment_item(
    item_id: int,
    item_data: ShipmentItemUpdate,
    db: Session = Depends(get_db),
):
    item = shipment_item_service.update_shipment_item(
        db, item_id, item_data
    )

    if not item:
        raise HTTPException(status_code=404, detail="Shipment item not found")

    return item


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_shipment_item(
    item_id: int,
    db: Session = Depends(get_db),
):
    deleted = shipment_item_service.delete_shipment_item(db, item_id)

    if not deleted:
        raise HTTPException(status_code=404, detail="Shipment item not found")