"""Pydantic schemas for Wenestu AI Companion modules."""

from datetime import date, datetime
from typing import Any, Literal, Optional

from pydantic import BaseModel, ConfigDict, Field


# --- Roadmap ---

class ChecklistItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    completed: bool
    sort_order: int


class ChecklistItemUpdate(BaseModel):
    completed: bool


class RoadmapStageResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    phase: str
    name: str
    slug: str
    description: str
    estimated_budget: float
    estimated_duration_days: int
    progress: int
    status: str
    dependencies: list[str] = []
    sort_order: int
    checklist_items: list[ChecklistItemResponse] = []


class RoadmapResponse(BaseModel):
    project_id: int
    phases: dict[str, list[RoadmapStageResponse]]
    total_budget: float
    total_duration_days: int
    overall_progress: int
    roadmap_type: Literal["full_build", "partial_work"] = "full_build"
    scope_summary: str = ""
    service_slugs: list[str] = []


# --- Reminders ---

class ReminderResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    message: str
    due_date: Optional[date] = None
    priority: str
    category: str
    is_read: bool
    created_at: datetime


# --- Quote Analyzer ---

class QuoteAnalyzeRequest(BaseModel):
    project_id: int
    filename: str = "quotation.pdf"


class QuoteAnalysisResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    project_id: int
    filename: str
    analysis: dict[str, Any]
    created_at: datetime


# --- Material Calculator ---

class MaterialCalcRequest(BaseModel):
    calc_type: Literal[
        "tiles", "paint", "granite", "false-ceiling", "wallpaper",
        "wood", "electrical-wiring", "plumbing-pipes",
    ]
    length_ft: float = Field(..., gt=0)
    width_ft: float = Field(default=0, ge=0)
    height_ft: float = Field(default=0, ge=0)
    wastage_pct: float = Field(default=10, ge=0, le=30)
    grade: str = "standard"


class MaterialCalcResponse(BaseModel):
    calc_type: str
    quantity: float
    unit: str
    estimated_cost_min: float
    estimated_cost_max: float
    breakdown: dict[str, Any]
    notes: str


# --- Quality Inspector ---

class InspectRequest(BaseModel):
    project_id: Optional[int] = None
    note: str = ""
    area: str = "general"


class InspectIssue(BaseModel):
    issue: str
    severity: Literal["low", "medium", "high"]
    confidence: float
    recommendation: str


class InspectResponse(BaseModel):
    summary: str
    overall_score: float
    issues: list[InspectIssue]
    passed_checks: list[str]


# --- Home Passport ---

class PassportSection(BaseModel):
    title: str
    items: list[dict[str, Any]]


class HomePassportResponse(BaseModel):
    project_id: int
    project_name: str
    completion_date: Optional[str] = None
    sections: list[PassportSection]
    export_ready: bool = True


# --- Home Health ---

class HealthMetric(BaseModel):
    label: str
    score: int
    status: Literal["excellent", "good", "warning", "critical"]
    insight: str


class HomeHealthResponse(BaseModel):
    project_id: int
    overall_score: int
    metrics: list[HealthMetric]


# --- Budget Optimizer ---

class SavingsSuggestion(BaseModel):
    category: str
    current_choice: str
    suggested_choice: str
    estimated_saving: float
    quality_impact: str
    reason: str


class BudgetOptimizerResponse(BaseModel):
    project_id: int
    total_potential_saving: float
    suggestions: list[SavingsSuggestion]


# --- Site Reports ---

class SiteReportCreate(BaseModel):
    report_date: date
    work_today: str = ""
    work_tomorrow: str = ""
    weather: str = ""
    delay_reason: Optional[str] = None
    progress_pct: int = Field(default=0, ge=0, le=100)
    timeline_impact: str = "none"
    photos: list[str] = []


class SiteReportResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    project_id: int
    report_date: date
    work_today: str
    work_tomorrow: str
    weather: str
    delay_reason: Optional[str] = None
    progress_pct: int
    timeline_impact: str
    photos: list[str] = []
    created_at: datetime


# --- Timeline ---

class TimelineTrackItem(BaseModel):
    name: str
    slug: str
    status: Literal["completed", "in_progress", "upcoming", "pending"]
    progress: int
    estimated_days: int


class ConstructionTimelineResponse(BaseModel):
    project_id: int
    overall_progress: int
    stages: list[TimelineTrackItem]


# --- Documents ---

class DocumentCreate(BaseModel):
    folder: str = "general"
    name: str
    doc_type: str = "document"
    file_url: Optional[str] = None
    metadata_json: dict[str, Any] = {}


class DocumentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    project_id: int
    folder: str
    name: str
    doc_type: str
    file_url: Optional[str] = None
    metadata_json: dict[str, Any] = {}
    created_at: datetime


# --- Maintenance ---

class MaintenanceItem(BaseModel):
    task: str
    frequency: str
    next_due: str
    priority: str
    estimated_cost: float


class MaintenanceResponse(BaseModel):
    project_id: int
    maintenance_mode: bool
    items: list[MaintenanceItem]


# --- Vastu ---

class VastuAnalyzeRequest(BaseModel):
    project_id: Optional[int] = None
    note: str = ""


class VastuRoomAnalysis(BaseModel):
    room: str
    current: str
    ideal: str
    score: int
    suggestion: str


class VastuResponse(BaseModel):
    summary: str
    overall_score: int
    rooms: list[VastuRoomAnalysis]
    optional: bool = True


# --- Benchmarks ---

class BenchmarkMetric(BaseModel):
    label: str
    value: float
    unit: str
    percentile: int


class BenchmarkResponse(BaseModel):
    city: str
    built_up_area: int
    sample_size: int
    metrics: list[BenchmarkMetric]
    charts: dict[str, list[dict[str, Any]]]


# --- Vendor Recommendations ---

class VendorRecommendation(BaseModel):
    vendor_id: int
    name: str
    match_score: int
    specialization: str
    reason: str
    estimated_quote: str
    availability: str


class VendorRecommendationsResponse(BaseModel):
    project_id: int
    stage: str
    recommendations: list[VendorRecommendation]


# --- What Am I Forgetting ---

class ForgettingItem(BaseModel):
    item: str
    category: str
    urgency: str
    cost_if_missed: str
    when_to_plan: str


class ForgettingResponse(BaseModel):
    project_id: Optional[int] = None
    intro: str
    items: list[ForgettingItem]
    proactive_tip: str


# --- Knowledge Center ---

class KnowledgeArticle(BaseModel):
    id: str
    title: str
    topic: str
    excerpt: str
    read_time_min: int
    tags: list[str]


class KnowledgeResponse(BaseModel):
    topics: list[str]
    articles: list[KnowledgeArticle]


# --- Analytics ---

class AnalyticsResponse(BaseModel):
    project_id: int
    budget_used_pct: float
    budget_remaining: float
    construction_progress: int
    upcoming_payments: list[dict[str, Any]]
    category_spending: list[dict[str, Any]]
    timeline_data: list[dict[str, Any]]


# --- Saved Designs ---

class SavedDesignCreate(BaseModel):
    design_id: str
    title: str = ""
    collection: str = "favorites"
    image_url: str = ""
    tags: list[str] = []


class SavedDesignResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    design_id: str
    title: str
    collection: str
    image_url: str
    tags: list[str] = []
    created_at: datetime


# --- Dream Gallery ---

class DreamDesign(BaseModel):
    id: str
    title: str
    category: str
    style: str
    image_url: str
    tags: list[str]


class DreamGalleryResponse(BaseModel):
    categories: list[str]
    styles: list[str]
    designs: list[DreamDesign]
