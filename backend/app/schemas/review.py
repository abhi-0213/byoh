from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class ReviewBase(BaseModel):
    vendor_id: int
    rating: int = Field(..., ge=1, le=5)
    comment: Optional[str] = None
    booking_id: Optional[int] = None


class ReviewCreate(ReviewBase):
    pass


class ReviewResponse(ReviewBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    customer_id: int
    created_at: datetime
    customer_name: Optional[str] = None


class ReviewListResponse(BaseModel):
    items: list[ReviewResponse]
    total: int
