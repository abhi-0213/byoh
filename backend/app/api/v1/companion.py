from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.companion import (
    AnalyticsResponse,
    BenchmarkResponse,
    BudgetOptimizerResponse,
    ChecklistItemUpdate,
    ConstructionTimelineResponse,
    DocumentCreate,
    DocumentResponse,
    DreamGalleryResponse,
    ForgettingResponse,
    HomeHealthResponse,
    HomePassportResponse,
    InspectResponse,
    KnowledgeResponse,
    MaintenanceResponse,
    MaterialCalcRequest,
    MaterialCalcResponse,
    QuoteAnalyzeRequest,
    QuoteAnalysisResponse,
    ReminderResponse,
    RoadmapResponse,
    RoadmapStageResponse,
    SavedDesignCreate,
    SavedDesignResponse,
    SiteReportCreate,
    SiteReportResponse,
    VastuAnalyzeRequest,
    VastuResponse,
    VendorRecommendationsResponse,
)
from app.services.companion_service import CompanionService

router = APIRouter(prefix="/companion", tags=["companion"])


@router.get("/reminders", response_model=list[ReminderResponse])
def dashboard_reminders(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return CompanionService(db).get_user_reminders(current_user)


@router.get("/knowledge", response_model=KnowledgeResponse)
def knowledge_center(
    topic: str | None = None,
    q: str | None = None,
    db: Session = Depends(get_db),
):
    return CompanionService(db).get_knowledge(topic, q)


@router.get("/benchmarks", response_model=BenchmarkResponse)
def cost_benchmarks(city: str = "Hyderabad", area: int = 1800, db: Session = Depends(get_db)):
    return CompanionService(db).get_benchmarks(city, area)


@router.post("/calculators", response_model=MaterialCalcResponse)
def material_calculator(data: MaterialCalcRequest, db: Session = Depends(get_db)):
    return CompanionService(db).calculate_material(data)


@router.post("/inspect", response_model=InspectResponse)
def quality_inspect(
    note: str = "",
    area: str = "general",
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return CompanionService(db).inspect_photo(current_user, note, area)


@router.post("/vastu", response_model=VastuResponse)
def vastu_analyze(
    data: VastuAnalyzeRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return CompanionService(db).analyze_vastu()


@router.get("/forgetting", response_model=ForgettingResponse)
def what_am_i_forgetting(
    project_id: int | None = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return CompanionService(db).get_forgetting(project_id, current_user)


@router.get("/dream-gallery", response_model=DreamGalleryResponse)
def dream_gallery(db: Session = Depends(get_db)):
    return CompanionService(db).get_dream_gallery()


@router.get("/saved-designs", response_model=list[SavedDesignResponse])
def list_saved_designs(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return CompanionService(db).list_saved_designs(current_user)


@router.post("/saved-designs", response_model=SavedDesignResponse, status_code=201)
def save_design(
    data: SavedDesignCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return CompanionService(db).save_design(current_user, data)


# --- Project-scoped ---

@router.get("/projects/{project_id}/roadmap", response_model=RoadmapResponse)
def get_roadmap(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return CompanionService(db).get_roadmap(project_id, current_user)


@router.patch("/roadmap/checklist/{item_id}", response_model=RoadmapStageResponse)
def update_checklist(
    item_id: int,
    data: ChecklistItemUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return CompanionService(db).update_checklist_item(item_id, current_user, data)


@router.get("/projects/{project_id}/reminders", response_model=list[ReminderResponse])
def project_reminders(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return CompanionService(db).get_reminders(project_id, current_user)


@router.post("/quotes/analyze", response_model=QuoteAnalysisResponse, status_code=201)
def analyze_quote(
    data: QuoteAnalyzeRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return CompanionService(db).analyze_quote(current_user, data)


@router.get("/projects/{project_id}/quotes", response_model=list[QuoteAnalysisResponse])
def list_quotes(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return CompanionService(db).list_quotes(project_id, current_user)


@router.get("/projects/{project_id}/passport", response_model=HomePassportResponse)
def home_passport(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return CompanionService(db).get_passport(project_id, current_user)


@router.get("/projects/{project_id}/health", response_model=HomeHealthResponse)
def home_health(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return CompanionService(db).get_health(project_id, current_user)


@router.get("/projects/{project_id}/budget-optimizer", response_model=BudgetOptimizerResponse)
def budget_optimizer(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return CompanionService(db).get_budget_optimizer(project_id, current_user)


@router.get("/projects/{project_id}/site-reports", response_model=list[SiteReportResponse])
def list_site_reports(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return CompanionService(db).list_site_reports(project_id, current_user)


@router.post("/projects/{project_id}/site-reports", response_model=SiteReportResponse, status_code=201)
def create_site_report(
    project_id: int,
    data: SiteReportCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return CompanionService(db).create_site_report(project_id, current_user, data)


@router.get("/projects/{project_id}/timeline", response_model=ConstructionTimelineResponse)
def construction_timeline(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return CompanionService(db).get_timeline(project_id, current_user)


@router.get("/projects/{project_id}/documents", response_model=list[DocumentResponse])
def list_documents(
    project_id: int,
    folder: str | None = None,
    q: str | None = Query(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    docs = CompanionService(db).list_documents(project_id, current_user)
    if folder:
        docs = [d for d in docs if d.folder == folder]
    if q:
        ql = q.lower()
        docs = [d for d in docs if ql in d.name.lower()]
    return docs


@router.post("/projects/{project_id}/documents", response_model=DocumentResponse, status_code=201)
def create_document(
    project_id: int,
    data: DocumentCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return CompanionService(db).create_document(project_id, current_user, data)


@router.get("/projects/{project_id}/maintenance", response_model=MaintenanceResponse)
def maintenance(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return CompanionService(db).get_maintenance(project_id, current_user)


@router.post("/projects/{project_id}/maintenance/enable", response_model=MaintenanceResponse)
def enable_maintenance(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return CompanionService(db).enable_maintenance_mode(project_id, current_user)


@router.get("/projects/{project_id}/vendors", response_model=VendorRecommendationsResponse)
def vendor_recommendations(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return CompanionService(db).get_vendor_recommendations(project_id, current_user)


@router.get("/projects/{project_id}/analytics", response_model=AnalyticsResponse)
def project_analytics(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return CompanionService(db).get_analytics(project_id, current_user)
