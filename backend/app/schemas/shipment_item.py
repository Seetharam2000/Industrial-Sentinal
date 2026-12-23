from pydantic import BaseModel, ConfigDict, Field


class ShipmentItemCreate(BaseModel):
    shipment_id: int = Field(gt=0)
    product_id: int = Field(gt=0)
    quantity: int = Field(gt=0)


class ShipmentItemUpdate(BaseModel):
    quantity: int = Field(gt=0)


class ShipmentItemResponse(BaseModel):
    id: int
    shipment_id: int
    product_id: int
    quantity: int

    model_config = ConfigDict(from_attributes=True)