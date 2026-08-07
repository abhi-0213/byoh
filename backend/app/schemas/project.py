from datetime import date, datetime
from typing import Any, Optional

from pydantic import BaseModel, ConfigDict, Field

from app.models.enums import ConstructionStage, ProjectScope


class ProjectBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    city: str = Field(..., min_length=1, max_length=100)
    plot_size: float = Field(..., gt=0)
    built_up_area: float = Field(..., gt=0)
    floors: int = Field(default=1, ge=1, le=50)
    budget: Optional[float] = Field(default=None, gt=0)
    construction_stage: ConstructionStage = ConstructionStage.PLANNING
    project_scope: ProjectScope = ProjectScope.FULL_BUILD
    expected_completion: Optional[date] = None


class ProjectCreate(ProjectBase):
    category_ids: list[int] = []
    scope_data: Optional[dict[str, Any]] = None


class ProjectUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    city: Optional[str] = Field(None, min_length=1, max_length=100)
    plot_size: Optional[float] = Field(None, gt=0)
    built_up_area: Optional[float] = Field(None, gt=0)
    floors: Optional[int] = Field(None, ge=1, le=50)
    budget: Optional[float] = Field(None, gt=0)
    construction_stage: Optional[ConstructionStage] = None
    project_scope: Optional[ProjectScope] = None
    expected_completion: Optional[date] = None
    progress: Optional[int] = Field(None, ge=0, le=100)
    maintenance_mode: Optional[bool] = None
    category_ids: Optional[list[int]] = None


class ProjectCategoryItem(BaseModel):
    id: int
    category_id: int
    name: str
    slug: str
    status: str


class ProjectResponse(ProjectBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    owner_id: int
    progress: int
    scope_data: Optional[dict[str, Any]] = None
    maintenance_mode: bool = False
    created_at: datetime
    updated_at: datetime


class ProjectDashboardResponse(ProjectResponse):
    categories_count: int = 0
    categories: list[ProjectCategoryItem] = []
    bookings_count: int = 0
    recent_activities: list[str] = []
    upcoming_tasks: list[str] = []


class ProjectListResponse(BaseModel):
    items: list[ProjectResponse]
    total: int
