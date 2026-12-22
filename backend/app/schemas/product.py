from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field

# Fields required when creating a product
class ProductCreate(BaseModel):
    sku: str = Field(min_length=2, max_length=50)
    name: str = Field(min_length=2, max_length=150)
    category: str = Field(min_length=2, max_length=100)
    unit_cost: Decimal = Field(ge=0)
    supplier_id: int = Field(gt=0)

# Fields that can be updated
class ProductUpdate(BaseModel):
    sku: str | None = Field(default=None, min_length=2, max_length=50)
    name: str | None = Field(default=None, min_length=2, max_length=150)
    category: str | None = Field(default=None, min_length=2, max_length=100)
    unit_cost: Decimal | None = Field(default=None, ge=0)
    supplier_id: int | None = Field(default=None, gt=0)

# Fields returned by the API
class ProductResponse(BaseModel):
    id: int
    sku: str
    name: str
    category: str
    unit_cost: Decimal
    supplier_id: int

    model_config = ConfigDict(from_attributes=True)