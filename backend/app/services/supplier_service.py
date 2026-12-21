
from sqlalchemy.orm import Session

from app.models.supplier import Supplier
from app.schemas.supplier import SupplierCreate, SupplierUpdate


def create_supplier(db: Session, supplier_data: SupplierCreate):
    supplier = Supplier(**supplier_data.model_dump())

    db.add(supplier)
    db.commit()
    db.refresh(supplier)

    return supplier


def get_supplier(db: Session, supplier_id: int):
    return (
        db.query(Supplier)
        .filter(Supplier.id == supplier_id)
        .first()
    )


def get_suppliers(db: Session, skip: int = 0, limit: int = 100):
    return (
        db.query(Supplier)
        .offset(skip)
        .limit(limit)
        .all()
    )


def update_supplier(
    db: Session,
    supplier_id: int,
    supplier_data: SupplierUpdate,
):
    supplier = get_supplier(db, supplier_id)

    if supplier is None:
        return None

    update_data = supplier_data.model_dump(
        exclude_unset=True,
        exclude_none=True,
    )

    for field, value in update_data.items():
        setattr(supplier, field, value)

    db.commit()
    db.refresh(supplier)

    return supplier


def delete_supplier(db: Session, supplier_id: int):
    supplier = get_supplier(db, supplier_id)

    if supplier is None:
        return None

    db.delete(supplier)
    db.commit()

    return supplier
