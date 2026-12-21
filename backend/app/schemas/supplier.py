
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


# Fields required when creating a supplier
class SupplierCreate(BaseModel):
    supplier_code: str = Field(min_length=2, max_length=50)
    name: str = Field(min_length=2, max_length=150)
    country: str = Field(min_length=2, max_length=100)
    city: str = Field(min_length=2, max_length=100)
    contact_email: str = Field(min_length=5, max_length=150)
    lead_time_days: int = Field(ge=0)


# Fields that can be updated
class SupplierUpdate(BaseModel):
    supplier_code: str | None = Field(default=None, min_length=2, max_length=50)
    name: str | None = Field(default=None, min_length=2, max_length=150)
    country: str | None = Field(default=None, min_length=2, max_length=100)
    city: str | None = Field(default=None, min_length=2, max_length=100)
    contact_email: str | None = Field(default=None, min_length=5, max_length=150)
    lead_time_days: int | None = Field(default=None, ge=0)
    is_active: bool | None = None


# Fields returned by the API
class SupplierResponse(BaseModel):
    id: int
    supplier_code: str
    name: str
    country: str
    city: str
    contact_email: str
    lead_time_days: int
    is_active: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
