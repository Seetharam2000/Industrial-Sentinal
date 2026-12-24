
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator


AlertSeverity = Literal["low", "medium", "high", "critical"]
AlertStatus = Literal["open", "acknowledged", "resolved"]


class AlertCreate(BaseModel):
    shipment_id: int | None = Field(default=None, gt=0)
    supplier_id: int | None = Field(default=None, gt=0)

    alert_type: str = Field(min_length=2, max_length=100)
    severity: AlertSeverity
    title: str = Field(min_length=2, max_length=200)
    message: str = Field(min_length=2)

    @model_validator(mode="after")
    def validate_alert_target(self):
        if (self.shipment_id is None) == (self.supplier_id is None):
            raise ValueError(
                "An alert must belong to exactly one shipment or supplier."
            )
        return self


class AlertUpdate(BaseModel):
    status: Literal["acknowledged", "resolved"]


class AlertResponse(BaseModel):
    id: int
    shipment_id: int | None
    supplier_id: int | None
    alert_type: str
    severity: AlertSeverity
    title: str
    message: str
    status: AlertStatus
    created_at: datetime
    acknowledged_at: datetime | None
    resolved_at: datetime | None

    model_config = ConfigDict(from_attributes=True)
