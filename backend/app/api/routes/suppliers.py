
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.schemas.supplier import (
    SupplierCreate,
    SupplierUpdate,
    SupplierResponse,
)
from app.services import supplier_service


router = APIRouter(
    prefix="/api/v1/suppliers",
    tags=["Suppliers"],
)


@router.post(
    "/",
    response_model=SupplierResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_supplier(
    supplier_data: SupplierCreate,
    db: Session = Depends(get_db),
):
    try:
        return supplier_service.create_supplier(db, supplier_data)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Supplier code or contact email already exists.",
        )


@router.get(
    "/",
    response_model=list[SupplierResponse],
)
def get_suppliers(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
):
    if skip < 0 or not 1 <= limit <= 100:
        raise HTTPException(
            status_code=400,
            detail="skip must be non-negative and limit must be between 1 and 100.",
        )

    return supplier_service.get_suppliers(db, skip, limit)


@router.get(
    "/{supplier_id}",
    response_model=SupplierResponse,
)
def get_supplier(
    supplier_id: int,
    db: Session = Depends(get_db),
):
    supplier = supplier_service.get_supplier(db, supplier_id)

    if supplier is None:
        raise HTTPException(
            status_code=404,
            detail="Supplier not found.",
        )

    return supplier


@router.put(
    "/{supplier_id}",
    response_model=SupplierResponse,
)
def update_supplier(
    supplier_id: int,
    supplier_data: SupplierUpdate,
    db: Session = Depends(get_db),
):
    try:
        supplier = supplier_service.update_supplier(
            db, supplier_id, supplier_data
        )

        if supplier is None:
            raise HTTPException(
                status_code=404,
                detail="Supplier not found.",
            )

        return supplier

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Supplier code or contact email already exists.",
        )


@router.delete(
    "/{supplier_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_supplier(
    supplier_id: int,
    db: Session = Depends(get_db),
):
    try:
        supplier = supplier_service.delete_supplier(db, supplier_id)

        if supplier is None:
            raise HTTPException(
                status_code=404,
                detail="Supplier not found.",
            )

        return None

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Supplier cannot be deleted because related records exist.",
        )
