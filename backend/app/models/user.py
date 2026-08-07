from datetime import datetime
from typing import TYPE_CHECKING, List, Optional

from sqlalchemy import DateTime, Enum, ForeignKey, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.models.enums import UserRole

if TYPE_CHECKING:
    from app.models.booking import Booking
    from app.models.companion import SavedDesign
    from app.models.vendor_discovery import UserLocationPreference, VendorFavorite, VendorRecentSearch
    from app.models.notification import Notification
    from app.models.project import Project
    from app.models.review import Review
    from app.models.vendor import Vendor


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    clerk_id: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    first_name: Mapped[Optional[str]] = mapped_column(String(100))
    last_name: Mapped[Optional[str]] = mapped_column(String(100))
    phone: Mapped[Optional[str]] = mapped_column(String(20))
    city: Mapped[Optional[str]] = mapped_column(String(100))
    avatar_url: Mapped[Optional[str]] = mapped_column(String(500))
    role: Mapped[UserRole] = mapped_column(Enum(UserRole), default=UserRole.CUSTOMER, nullable=False)
    is_active: Mapped[bool] = mapped_column(default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    projects: Mapped[List["Project"]] = relationship("Project", back_populates="owner")
    vendor_profile: Mapped[Optional["Vendor"]] = relationship("Vendor", back_populates="user", uselist=False)
    bookings: Mapped[List["Booking"]] = relationship("Booking", back_populates="customer")
    reviews: Mapped[List["Review"]] = relationship("Review", back_populates="customer")
    notifications: Mapped[List["Notification"]] = relationship("Notification", back_populates="user")
    saved_designs: Mapped[List["SavedDesign"]] = relationship("SavedDesign", back_populates="user")
    vendor_favorites: Mapped[List["VendorFavorite"]] = relationship(
        "VendorFavorite", back_populates="user", cascade="all, delete-orphan"
    )
    location_preference: Mapped[Optional["UserLocationPreference"]] = relationship(
        "UserLocationPreference", back_populates="user", uselist=False, cascade="all, delete-orphan"
    )
    vendor_searches: Mapped[List["VendorRecentSearch"]] = relationship(
        "VendorRecentSearch", back_populates="user", cascade="all, delete-orphan"
    )
