from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field

from app.models.enums import BookingStatus


class BookingBase(BaseModel):
    vendor_id: int
    project_id: int
    category_id: int
    message: Optional[str] = None


class BookingCreate(BookingBase):
    pass


class BookingUpdate(BaseModel):
    status: Optional[BookingStatus] = None
    message: Optional[str] = None


class BookingResponse(BookingBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    customer_id: int
    status: BookingStatus
    created_at: datetime
    updated_at: datetime
    vendor_name: Optional[str] = None
    category_name: Optional[str] = None
    project_name: Optional[str] = None


class BookingListResponse(BaseModel):
    items: list[BookingResponse]
    total: int
