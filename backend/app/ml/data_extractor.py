from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import (
    Supplier,
    Product,
    Shipment,
    ShipmentItem,
    ShipmentEvent,
)


def extract_supply_chain_data(db: Session) -> dict:
    """
    Extract supply-chain records from PostgreSQL.

    Returns supplier, product, shipment, shipment-item
    and shipment-event data as Python dictionaries.
    """

    suppliers = db.scalars(select(Supplier)).all()
    products = db.scalars(select(Product)).all()
    shipments = db.scalars(select(Shipment)).all()
    shipment_items = db.scalars(select(ShipmentItem)).all()
    shipment_events = db.scalars(select(ShipmentEvent)).all()

    return {
        "suppliers": [
            {
                "id": s.id,
                "supplier_code": s.supplier_code,
                "name": s.name,
                "country": s.country,
                "city": s.city,
                "lead_time_days": s.lead_time_days,
                "is_active": s.is_active,
            }
            for s in suppliers
        ],

        "products": [
            {
                "id": p.id,
                "sku": p.sku,
                "name": p.name,
                "category": p.category,
                "unit_cost": float(p.unit_cost),
                "supplier_id": p.supplier_id,
            }
            for p in products
        ],

        "shipments": [
            {
                "id": sh.id,
                "shipment_number": sh.shipment_number,
                "supplier_id": sh.supplier_id,
                "origin": sh.origin,
                "destination": sh.destination,
                "departure_date": sh.departure_date,
                "expected_delivery_date": sh.expected_delivery_date,
                "actual_delivery_date": sh.actual_delivery_date,
                "status": sh.status,
            }
            for sh in shipments
        ],

        "shipment_items": [
            {
                "id": item.id,
                "shipment_id": item.shipment_id,
                "product_id": item.product_id,
                "quantity": item.quantity,
            }
            for item in shipment_items
        ],

        "shipment_events": [
            {
                "id": event.id,
                "shipment_id": event.shipment_id,
                "event_type": event.event_type,
                "location": event.location,
                "description": event.description,
                "event_timestamp": event.event_timestamp,
            }
            for event in shipment_events
        ],
    }