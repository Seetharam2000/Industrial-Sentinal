
from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field, model_validator


VALID_STATUSES = {
    "pending",
    "in_transit",
    "delayed",
    "delivered",
    "cancelled",
}


class ShipmentCreate(BaseModel):
    shipment_number: str = Field(min_length=2, max_length=50)
    supplier_id: int = Field(gt=0)
    origin: str = Field(min_length=2, max_length=150)
    destination: str = Field(min_length=2, max_length=150)
    departure_date: date
    expected_delivery_date: date
    actual_delivery_date: date | None = None
    status: str = "pending"

    @model_validator(mode="after")
    def validate_dates_and_status(self):
        if self.expected_delivery_date < self.departure_date:
            raise ValueError(
                "Expected delivery date cannot precede departure date."
            )

        if (
            self.actual_delivery_date is not None
            and self.actual_delivery_date < self.departure_date
        ):
            raise ValueError(
                "Actual delivery date cannot precede departure date."
            )

        if self.status not in VALID_STATUSES:
            raise ValueError("Invalid shipment status.")

        return self


class ShipmentUpdate(BaseModel):
    shipment_number: str | None = Field(default=None, min_length=2, max_length=50)
    supplier_id: int | None = Field(default=None, gt=0)
    origin: str | None = Field(default=None, min_length=2, max_length=150)
    destination: str | None = Field(default=None, min_length=2, max_length=150)
    departure_date: date | None = None
    expected_delivery_date: date | None = None
    actual_delivery_date: date | None = None
    status: str | None = None

    @model_validator(mode="after")
    def validate_status(self):
        if self.status is not None and self.status not in VALID_STATUSES:
            raise ValueError("Invalid shipment status.")

        return self


class ShipmentResponse(BaseModel):
    id: int
    shipment_number: str
    supplier_id: int
    origin: str
    destination: str
    departure_date: date
    expected_delivery_date: date
    actual_delivery_date: date | None
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
