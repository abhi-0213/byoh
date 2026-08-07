from datetime import date, datetime
from typing import TYPE_CHECKING, List, Optional

from sqlalchemy import JSON, Boolean, Date, DateTime, Enum, Float, ForeignKey, Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.models.enums import ConstructionStage, ProjectScope

if TYPE_CHECKING:
    from app.models.booking import Booking
    from app.models.companion import (
        ProjectDocument,
        ProjectReminder,
        QuoteAnalysis,
        RoadmapStage,
        SiteReport,
    )
    from app.models.project_category import ProjectCategory
    from app.models.user import User


class Project(Base):
    __tablename__ = "projects"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    owner_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    city: Mapped[str] = mapped_column(String(100), nullable=False)
    plot_size: Mapped[float] = mapped_column(Float, nullable=False)
    built_up_area: Mapped[float] = mapped_column(Float, nullable=False)
    floors: Mapped[int] = mapped_column(Integer, default=1)
    budget: Mapped[Optional[float]] = mapped_column(Float, nullable=True)
    project_scope: Mapped[str] = mapped_column(String(20), default=ProjectScope.FULL_BUILD.value)
    construction_stage: Mapped[ConstructionStage] = mapped_column(
        Enum(ConstructionStage), default=ConstructionStage.PLANNING
    )
    expected_completion: Mapped[Optional[date]] = mapped_column(Date)
    progress: Mapped[int] = mapped_column(Integer, default=0)
    scope_data: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    maintenance_mode: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    owner: Mapped["User"] = relationship("User", back_populates="projects")
    project_categories: Mapped[List["ProjectCategory"]] = relationship(
        "ProjectCategory", back_populates="project", cascade="all, delete-orphan"
    )
    bookings: Mapped[List["Booking"]] = relationship("Booking", back_populates="project")
    roadmap_stages: Mapped[List["RoadmapStage"]] = relationship(
        "RoadmapStage", back_populates="project", cascade="all, delete-orphan"
    )
    reminders: Mapped[List["ProjectReminder"]] = relationship(
        "ProjectReminder", back_populates="project", cascade="all, delete-orphan"
    )
    quote_analyses: Mapped[List["QuoteAnalysis"]] = relationship(
        "QuoteAnalysis", back_populates="project", cascade="all, delete-orphan"
    )
    site_reports: Mapped[List["SiteReport"]] = relationship(
        "SiteReport", back_populates="project", cascade="all, delete-orphan"
    )
    documents: Mapped[List["ProjectDocument"]] = relationship(
        "ProjectDocument", back_populates="project", cascade="all, delete-orphan"
    )
