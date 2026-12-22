
from sqlalchemy.orm import Session

from app.models.product import Product
from app.schemas.product import ProductCreate, ProductUpdate

def create_product(db: Session, product_data: ProductCreate):
    product = Product(**product_data.model_dump())

    db.add(product)
    db.commit()
    db.refresh(product)

    return product

def get_product(db: Session, product_id: int):
    return (
        db.query(Product)
        .filter(Product.id == product_id)
        .first()
    )

def get_products(db: Session, skip: int = 0, limit: int = 100):
    return (
        db.query(Product)
        .offset(skip)
        .limit(limit)
        .all()
    )

def update_product(
    db: Session,
    product_id: int,
    product_data: ProductUpdate,
):
    product = get_product(db, product_id)

    if product is None:
        return None

    update_data = product_data.model_dump(
        exclude_unset=True,
        exclude_none=True,
    )

    for field, value in update_data.items():
        setattr(product, field, value)

    db.commit()
    db.refresh(product)

    return product

def delete_product(db: Session, product_id: int):
    product = get_product(db, product_id)

    if product is None:
        return None

    db.delete(product)
    db.commit()

    return product