from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.models.enums import VerificationStatus


class PortfolioImageResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    image_url: str
    caption: str


class VendorServiceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    category_id: int
    category_name: Optional[str] = None


class VendorBase(BaseModel):
    business_name: str = Field(..., min_length=1, max_length=255)
    owner_name: str = Field(..., min_length=1, max_length=255)
    phone: str = Field(..., min_length=10, max_length=20)
    email: EmailStr
    city: str = Field(..., min_length=1, max_length=100)
    gst_number: Optional[str] = None
    years_of_experience: int = Field(default=0, ge=0)
    areas_served: str = ""
    price_range_min: float = Field(default=0, ge=0)
    price_range_max: float = Field(default=0, ge=0)
    bio: Optional[str] = None


class VendorCreate(VendorBase):
    category_ids: list[int] = []


class VendorUpdate(BaseModel):
    business_name: Optional[str] = Field(None, min_length=1, max_length=255)
    owner_name: Optional[str] = Field(None, min_length=1, max_length=255)
    phone: Optional[str] = Field(None, min_length=10, max_length=20)
    email: Optional[EmailStr] = None
    city: Optional[str] = Field(None, min_length=1, max_length=100)
    gst_number: Optional[str] = None
    years_of_experience: Optional[int] = Field(None, ge=0)
    areas_served: Optional[str] = None
    price_range_min: Optional[float] = Field(None, ge=0)
    price_range_max: Optional[float] = Field(None, ge=0)
    bio: Optional[str] = None
    category_ids: Optional[list[int]] = None


class VendorResponse(VendorBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    rating: float
    review_count: int
    verification_status: VerificationStatus
    created_at: datetime
    services: list[VendorServiceResponse] = []
    portfolio_images: list[PortfolioImageResponse] = []


class VendorListResponse(BaseModel):
    items: list[VendorResponse]
    total: int
