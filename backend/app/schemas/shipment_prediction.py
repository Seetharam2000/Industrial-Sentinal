
from pydantic import BaseModel, Field, ConfigDict


class ShipmentPredictionRequest(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "scheduled_days": 4,
                "shipping_mode": "Standard Class",
                "payment_type": "DEBIT",
                "customer_segment": "Consumer",
                "market": "Pacific Asia",
                "order_region": "Southeast Asia",
                "order_country": "Indonesia",
                "item_count": 2,
                "total_quantity": 3,
                "average_discount": 10.0,
                "maximum_discount": 15.0,
                "average_product_price": 100.0,
                "total_order_value": 270.0,
                "order_month": 6,
                "order_day_of_week": 2
            }
        }
    )

    scheduled_days: int = Field(ge=0)
    shipping_mode: str
    payment_type: str
    customer_segment: str
    market: str
    order_region: str
    order_country: str

    item_count: int = Field(ge=1)
    total_quantity: int = Field(ge=1)

    average_discount: float = Field(ge=0)
    maximum_discount: float = Field(ge=0)
    average_product_price: float = Field(ge=0)
    total_order_value: float = Field(ge=0)

    order_month: int = Field(ge=1, le=12)
    order_day_of_week: int = Field(ge=0, le=6)
