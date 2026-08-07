from datetime import datetime
from typing import TYPE_CHECKING, List

from sqlalchemy import DateTime, Float, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base

if TYPE_CHECKING:
    from app.models.booking import Booking
    from app.models.project_category import ProjectCategory
    from app.models.vendor_service import VendorService


class Category(Base):
    __tablename__ = "categories"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False)
    slug: Mapped[str] = mapped_column(String(100), unique=True, nullable=False, index=True)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    hero_image: Mapped[str] = mapped_column(String(500), nullable=False)
    estimated_cost_min: Mapped[float] = mapped_column(Float, default=0)
    estimated_cost_max: Mapped[float] = mapped_column(Float, default=0)
    is_active: Mapped[bool] = mapped_column(default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    project_categories: Mapped[List["ProjectCategory"]] = relationship(
        "ProjectCategory", back_populates="category"
    )
    vendor_services: Mapped[List["VendorService"]] = relationship("VendorService", back_populates="category")
    bookings: Mapped[List["Booking"]] = relationship("Booking", back_populates="category")
