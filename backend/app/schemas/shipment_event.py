from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class ShipmentEventCreate(BaseModel):
    shipment_id: int = Field(gt=0)
    event_type: str = Field(min_length=2, max_length=100)
    location: str = Field(min_length=2, max_length=150)
    description: str | None = None


class ShipmentEventUpdate(BaseModel):
    event_type: str | None = Field(
        default=None,
        min_length=2,
        max_length=100,
    )
    location: str | None = Field(
        default=None,
        min_length=2,
        max_length=150,
    )
    description: str | None = None


class ShipmentEventResponse(BaseModel):
    id: int
    shipment_id: int
    event_type: str
    location: str
    description: str | None
    event_timestamp: datetime

    model_config = ConfigDict(from_attributes=True)