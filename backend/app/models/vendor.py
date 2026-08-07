from datetime import datetime
from typing import TYPE_CHECKING, List, Optional

from sqlalchemy import JSON, Boolean, DateTime, Enum, Float, ForeignKey, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.models.enums import VerificationStatus

if TYPE_CHECKING:
    from app.models.booking import Booking
    from app.models.portfolio_image import PortfolioImage
    from app.models.review import Review
    from app.models.user import User
    from app.models.vendor_discovery import (
        VendorCertification,
        VendorCompletedProject,
        VendorFavorite,
        VendorImage,
        VendorProduct,
    )
    from app.models.vendor_service import VendorService


class Vendor(Base):
    __tablename__ = "vendors"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), unique=True, nullable=False)
    business_name: Mapped[str] = mapped_column(String(255), nullable=False)
    owner_name: Mapped[str] = mapped_column(String(255), nullable=False)
    phone: Mapped[str] = mapped_column(String(20), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False)
    city: Mapped[str] = mapped_column(String(100), nullable=False)
    gst_number: Mapped[Optional[str]] = mapped_column(String(20))
    years_of_experience: Mapped[int] = mapped_column(Integer, default=0)
    areas_served: Mapped[str] = mapped_column(Text, default="")
    price_range_min: Mapped[float] = mapped_column(Float, default=0)
    price_range_max: Mapped[float] = mapped_column(Float, default=0)
    rating: Mapped[float] = mapped_column(Float, default=0)
    review_count: Mapped[int] = mapped_column(Integer, default=0)
    verification_status: Mapped[VerificationStatus] = mapped_column(
        Enum(VerificationStatus), default=VerificationStatus.PENDING
    )
    bio: Mapped[Optional[str]] = mapped_column(Text)
    # Discovery & location
    latitude: Mapped[Optional[float]] = mapped_column(Float, index=True)
    longitude: Mapped[Optional[float]] = mapped_column(Float, index=True)
    address: Mapped[str] = mapped_column(String(500), default="")
    area: Mapped[str] = mapped_column(String(120), default="")
    pin_code: Mapped[str] = mapped_column(String(10), default="")
    cover_image_url: Mapped[Optional[str]] = mapped_column(String(500))
    google_rating: Mapped[Optional[float]] = mapped_column(Float)
    google_review_count: Mapped[int] = mapped_column(Integer, default=0)
    byoh_rating: Mapped[float] = mapped_column(Float, default=0)
    byoh_smart_score: Mapped[float] = mapped_column(Float, default=0)
    price_category: Mapped[str] = mapped_column(String(20), default="standard")
    installation_available: Mapped[bool] = mapped_column(Boolean, default=True)
    delivery_available: Mapped[bool] = mapped_column(Boolean, default=False)
    byoh_orders_count: Mapped[int] = mapped_column(Integer, default=0)
    completed_projects_count: Mapped[int] = mapped_column(Integer, default=0)
    response_time_hours: Mapped[float] = mapped_column(Float, default=24)
    complaint_rate: Mapped[float] = mapped_column(Float, default=0)
    repeat_customer_rate: Mapped[float] = mapped_column(Float, default=0)
    warranty_months: Mapped[int] = mapped_column(Integer, default=12)
    whatsapp_number: Mapped[Optional[str]] = mapped_column(String(20))
    is_featured: Mapped[bool] = mapped_column(Boolean, default=False)
    store_hours: Mapped[Optional[dict]] = mapped_column(JSON, default=dict)
    brands_sold: Mapped[Optional[list]] = mapped_column(JSON, default=list)
    data_source: Mapped[str] = mapped_column(String(30), default="byoh")
    is_open_override: Mapped[Optional[bool]] = mapped_column(Boolean, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    user: Mapped["User"] = relationship("User", back_populates="vendor_profile")
    services: Mapped[List["VendorService"]] = relationship(
        "VendorService", back_populates="vendor", cascade="all, delete-orphan"
    )
    portfolio_images: Mapped[List["PortfolioImage"]] = relationship(
        "PortfolioImage", back_populates="vendor", cascade="all, delete-orphan"
    )
    bookings: Mapped[List["Booking"]] = relationship("Booking", back_populates="vendor")
    reviews: Mapped[List["Review"]] = relationship("Review", back_populates="vendor")
    vendor_products: Mapped[List["VendorProduct"]] = relationship(
        "VendorProduct", back_populates="vendor", cascade="all, delete-orphan"
    )
    discovery_images: Mapped[List["VendorImage"]] = relationship(
        "VendorImage", back_populates="vendor", cascade="all, delete-orphan"
    )
    completed_projects: Mapped[List["VendorCompletedProject"]] = relationship(
        "VendorCompletedProject", back_populates="vendor", cascade="all, delete-orphan"
    )
    certifications: Mapped[List["VendorCertification"]] = relationship(
        "VendorCertification", back_populates="vendor", cascade="all, delete-orphan"
    )
    favorites: Mapped[List["VendorFavorite"]] = relationship("VendorFavorite", back_populates="vendor")
