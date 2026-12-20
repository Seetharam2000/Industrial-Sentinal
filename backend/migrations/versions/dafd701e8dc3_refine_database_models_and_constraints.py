"""refine database models and constraints

Revision ID: dafd701e8dc3
Revises: 
Create Date: 2026-12-20 19:55:40.584088

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'dafd701e8dc3'
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None



def upgrade() -> None:
    # Remove redundant primary-key indexes
    op.drop_index(op.f('ix_products_id'), table_name='products')
    op.drop_index(op.f('ix_shipment_events_id'), table_name='shipment_events')
    op.drop_index(op.f('ix_shipment_items_id'), table_name='shipment_items')
    op.drop_index(op.f('ix_shipments_id'), table_name='shipments')
    op.drop_index(op.f('ix_suppliers_id'), table_name='suppliers')

    # Shipment item uniqueness
    op.create_unique_constraint(
        'uq_shipment_items_shipment_product',
        'shipment_items',
        ['shipment_id', 'product_id']
    )

    # Supplier validation
    op.create_check_constraint(
        'ck_suppliers_lead_time_non_negative',
        'suppliers',
        'lead_time_days >= 0'
    )

    # Product validation
    op.create_check_constraint(
        'ck_products_unit_cost_non_negative',
        'products',
        'unit_cost >= 0'
    )

    # Shipment validation
    op.create_check_constraint(
        'ck_shipments_expected_date_valid',
        'shipments',
        'expected_delivery_date >= departure_date'
    )

    op.create_check_constraint(
        'ck_shipments_actual_date_valid',
        'shipments',
        'actual_delivery_date IS NULL OR actual_delivery_date >= departure_date'
    )

    op.create_check_constraint(
        'ck_shipments_status_valid',
        'shipments',
        "status IN ('pending', 'in_transit', 'delayed', 'delivered', 'cancelled')"
    )

    # Shipment item validation
    op.create_check_constraint(
        'ck_shipment_items_quantity_positive',
        'shipment_items',
        'quantity > 0'
    )

    # Shipment event validation
    op.create_check_constraint(
        'ck_shipment_events_event_type_not_empty',
        'shipment_events',
        'length(trim(event_type)) > 0'
    )

    op.create_check_constraint(
        'ck_shipment_events_location_not_empty',
        'shipment_events',
        'length(trim(location)) > 0'
    )


def downgrade() -> None:
    # Remove shipment event constraints
    op.drop_constraint(
        'ck_shipment_events_location_not_empty',
        'shipment_events',
        type_='check'
    )
    op.drop_constraint(
        'ck_shipment_events_event_type_not_empty',
        'shipment_events',
        type_='check'
    )

    # Remove shipment item constraints
    op.drop_constraint(
        'ck_shipment_items_quantity_positive',
        'shipment_items',
        type_='check'
    )
    op.drop_constraint(
        'uq_shipment_items_shipment_product',
        'shipment_items',
        type_='unique'
    )

    # Remove shipment constraints
    op.drop_constraint(
        'ck_shipments_status_valid',
        'shipments',
        type_='check'
    )
    op.drop_constraint(
        'ck_shipments_actual_date_valid',
        'shipments',
        type_='check'
    )
    op.drop_constraint(
        'ck_shipments_expected_date_valid',
        'shipments',
        type_='check'
    )

    # Remove product and supplier constraints
    op.drop_constraint(
        'ck_products_unit_cost_non_negative',
        'products',
        type_='check'
    )
    op.drop_constraint(
        'ck_suppliers_lead_time_non_negative',
        'suppliers',
        type_='check'
    )

    # Restore the previously removed indexes
    op.create_index(op.f('ix_suppliers_id'), 'suppliers', ['id'], unique=False)
    op.create_index(op.f('ix_shipments_id'), 'shipments', ['id'], unique=False)
    op.create_index(op.f('ix_shipment_items_id'), 'shipment_items', ['id'], unique=False)
    op.create_index(op.f('ix_shipment_events_id'), 'shipment_events', ['id'], unique=False)
    op.create_index(op.f('ix_products_id'), 'products', ['id'], unique=False)
