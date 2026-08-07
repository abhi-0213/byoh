"""Business logic for Wenestu AI Companion modules."""

from sqlalchemy.orm import Session, joinedload

from app.core.exceptions import ForbiddenException, NotFoundException
from app.models.companion import (
    ProjectDocument,
    ProjectReminder,
    QuoteAnalysis,
    RoadmapChecklistItem,
    RoadmapStage,
    SavedDesign,
    SiteReport,
)
from app.models.project import Project
from app.models.user import User
from app.repositories.project_repository import ProjectRepository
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
    VastuResponse,
    VendorRecommendationsResponse,
)
from app.services import companion_mock
from app.services.roadmap_service import _load_project, generate_roadmap, roadmap_meta


class CompanionService:
    def __init__(self, db: Session):
        self.db = db
        self.project_repo = ProjectRepository(db)

    def _get_project(self, project_id: int, user: User) -> Project:
        project = self.project_repo.get_by_id(project_id)
        if not project:
            raise NotFoundException("Project")
        if project.owner_id != user.id and user.role.value != "admin":
            raise ForbiddenException("Not authorized")
        return project

    def ensure_roadmap(self, project: Project) -> None:
        generate_roadmap(self.db, project)

    def get_roadmap(self, project_id: int, user: User) -> RoadmapResponse:
        project = self._get_project(project_id, user)
        self.ensure_roadmap(project)
        project = _load_project(self.db, project_id) or project
        meta = roadmap_meta(project)
        stages = (
            self.db.query(RoadmapStage)
            .options(joinedload(RoadmapStage.checklist_items))
            .filter(RoadmapStage.project_id == project_id)
            .order_by(RoadmapStage.sort_order)
            .all()
        )
        phases: dict[str, list[RoadmapStageResponse]] = {}
        total_budget = 0.0
        total_days = 0
        total_progress = 0
        for s in stages:
            phases.setdefault(s.phase, []).append(RoadmapStageResponse.model_validate(s))
            total_budget += s.estimated_budget
            total_days += s.estimated_duration_days
            total_progress += s.progress
        overall = round(total_progress / max(len(stages), 1))
        return RoadmapResponse(
            project_id=project_id,
            phases=phases,
            total_budget=round(total_budget, 2),
            total_duration_days=total_days,
            overall_progress=overall,
            roadmap_type=meta["roadmap_type"],
            scope_summary=meta["scope_summary"],
            service_slugs=meta["service_slugs"],
        )

    def update_checklist_item(self, item_id: int, user: User, data: ChecklistItemUpdate) -> RoadmapStageResponse:
        item = self.db.query(RoadmapChecklistItem).filter(RoadmapChecklistItem.id == item_id).first()
        if not item:
            raise NotFoundException("Checklist item")
        stage = self.db.query(RoadmapStage).filter(RoadmapStage.id == item.stage_id).first()
        if not stage:
            raise NotFoundException("Stage")
        self._get_project(stage.project_id, user)
        item.completed = data.completed
        self.db.commit()

        items = self.db.query(RoadmapChecklistItem).filter(RoadmapChecklistItem.stage_id == stage.id).all()
        done = sum(1 for i in items if i.completed)
        stage.progress = round(done / max(len(items), 1) * 100)
        if stage.progress == 100:
            stage.status = "completed"
        elif stage.progress > 0:
            stage.status = "in_progress"
        self.db.commit()
        self.db.refresh(stage)
        stage = (
            self.db.query(RoadmapStage)
            .options(joinedload(RoadmapStage.checklist_items))
            .filter(RoadmapStage.id == stage.id)
            .first()
        )
        return RoadmapStageResponse.model_validate(stage)

    def get_reminders(self, project_id: int, user: User) -> list[ReminderResponse]:
        project = self._get_project(project_id, user)
        existing = self.db.query(ProjectReminder).filter(ProjectReminder.project_id == project_id).count()
        if existing == 0:
            for r in companion_mock.mock_reminders(project):
                self.db.add(ProjectReminder(project_id=project_id, **r))
            self.db.commit()
        rows = (
            self.db.query(ProjectReminder)
            .filter(ProjectReminder.project_id == project_id)
            .order_by(ProjectReminder.due_date)
            .all()
        )
        return [ReminderResponse.model_validate(r) for r in rows]

    def get_user_reminders(self, user: User, limit: int = 8) -> list[ReminderResponse]:
        projects = self.project_repo.get_by_owner(user.id, 0, 20)
        all_reminders: list[ReminderResponse] = []
        for p in projects:
            all_reminders.extend(self.get_reminders(p.id, user))
        all_reminders.sort(key=lambda r: r.due_date or r.created_at.date())
        return all_reminders[:limit]

    def analyze_quote(self, user: User, data: QuoteAnalyzeRequest) -> QuoteAnalysisResponse:
        project = self._get_project(data.project_id, user)
        analysis = companion_mock.mock_quote_analysis(data.filename, project)
        record = QuoteAnalysis(project_id=project.id, filename=data.filename, analysis=analysis)
        self.db.add(record)
        self.db.commit()
        self.db.refresh(record)
        return QuoteAnalysisResponse.model_validate(record)

    def list_quotes(self, project_id: int, user: User) -> list[QuoteAnalysisResponse]:
        self._get_project(project_id, user)
        rows = self.db.query(QuoteAnalysis).filter(QuoteAnalysis.project_id == project_id).order_by(QuoteAnalysis.created_at.desc()).all()
        return [QuoteAnalysisResponse.model_validate(r) for r in rows]

    def calculate_material(self, data: MaterialCalcRequest) -> MaterialCalcResponse:
        return companion_mock.mock_material_calc(
            data.calc_type, data.length_ft, data.width_ft, data.height_ft, data.wastage_pct, data.grade
        )

    def inspect_photo(self, user: User, note: str = "", area: str = "general") -> InspectResponse:
        return companion_mock.mock_inspect(note, area)

    def get_passport(self, project_id: int, user: User) -> HomePassportResponse:
        project = self._get_project(project_id, user)
        return companion_mock.mock_home_passport(project)

    def get_health(self, project_id: int, user: User) -> HomeHealthResponse:
        project = self._get_project(project_id, user)
        return companion_mock.mock_home_health(project)

    def get_budget_optimizer(self, project_id: int, user: User) -> BudgetOptimizerResponse:
        project = self._get_project(project_id, user)
        return companion_mock.mock_budget_optimizer(project)

    def list_site_reports(self, project_id: int, user: User) -> list[SiteReportResponse]:
        self._get_project(project_id, user)
        rows = self.db.query(SiteReport).filter(SiteReport.project_id == project_id).order_by(SiteReport.report_date.desc()).all()
        return [SiteReportResponse.model_validate(r) for r in rows]

    def create_site_report(self, project_id: int, user: User, data: SiteReportCreate) -> SiteReportResponse:
        self._get_project(project_id, user)
        report = SiteReport(project_id=project_id, **data.model_dump())
        self.db.add(report)
        self.db.commit()
        self.db.refresh(report)
        return SiteReportResponse.model_validate(report)

    def get_timeline(self, project_id: int, user: User) -> ConstructionTimelineResponse:
        project = self._get_project(project_id, user)
        self.ensure_roadmap(project)
        stages = self.db.query(RoadmapStage).filter(RoadmapStage.project_id == project_id).order_by(RoadmapStage.sort_order).all()
        return companion_mock.mock_timeline(stages)

    def list_documents(self, project_id: int, user: User) -> list[DocumentResponse]:
        self._get_project(project_id, user)
        rows = self.db.query(ProjectDocument).filter(ProjectDocument.project_id == project_id).order_by(ProjectDocument.folder, ProjectDocument.name).all()
        if not rows:
            defaults = [
                ("permissions", "Sale Deed", "legal"),
                ("permissions", "Building Approval", "approval"),
                ("plans", "Floor Plan — Rev 3", "drawing"),
                ("plans", "Structural Drawings", "drawing"),
                ("plans", "Electrical Layout", "drawing"),
                ("plans", "Plumbing Layout", "drawing"),
                ("bills", "Foundation Invoice", "invoice"),
                ("insurance", "Construction Insurance", "insurance"),
            ]
            for folder, name, doc_type in defaults:
                self.db.add(ProjectDocument(project_id=project_id, folder=folder, name=name, doc_type=doc_type))
            self.db.commit()
            rows = self.db.query(ProjectDocument).filter(ProjectDocument.project_id == project_id).all()
        return [DocumentResponse.model_validate(r) for r in rows]

    def create_document(self, project_id: int, user: User, data: DocumentCreate) -> DocumentResponse:
        self._get_project(project_id, user)
        doc = ProjectDocument(project_id=project_id, **data.model_dump())
        self.db.add(doc)
        self.db.commit()
        self.db.refresh(doc)
        return DocumentResponse.model_validate(doc)

    def get_maintenance(self, project_id: int, user: User) -> MaintenanceResponse:
        project = self._get_project(project_id, user)
        return companion_mock.mock_maintenance(project)

    def enable_maintenance_mode(self, project_id: int, user: User) -> MaintenanceResponse:
        project = self._get_project(project_id, user)
        project.maintenance_mode = True
        project.construction_stage = project.construction_stage  # no-op, keep stage
        self.db.commit()
        return companion_mock.mock_maintenance(project)

    def analyze_vastu(self) -> VastuResponse:
        return companion_mock.mock_vastu()

    def get_benchmarks(self, city: str = "Hyderabad", area: int = 1800) -> BenchmarkResponse:
        return companion_mock.mock_benchmarks(city, area)

    def get_vendor_recommendations(self, project_id: int, user: User) -> VendorRecommendationsResponse:
        project = self._get_project(project_id, user)
        return companion_mock.mock_vendor_recommendations(project)

    def get_forgetting(self, project_id: int | None, user: User) -> ForgettingResponse:
        project = self._get_project(project_id, user) if project_id else None
        return companion_mock.mock_forgetting(project)

    def get_knowledge(self, topic: str | None = None, q: str | None = None) -> KnowledgeResponse:
        return companion_mock.mock_knowledge(topic, q)

    def get_analytics(self, project_id: int, user: User) -> AnalyticsResponse:
        project = self._get_project(project_id, user)
        return companion_mock.mock_analytics(project)

    def list_saved_designs(self, user: User) -> list[SavedDesignResponse]:
        rows = self.db.query(SavedDesign).filter(SavedDesign.user_id == user.id).order_by(SavedDesign.created_at.desc()).all()
        return [SavedDesignResponse.model_validate(r) for r in rows]

    def save_design(self, user: User, data: SavedDesignCreate) -> SavedDesignResponse:
        design = SavedDesign(user_id=user.id, **data.model_dump())
        self.db.add(design)
        self.db.commit()
        self.db.refresh(design)
        return SavedDesignResponse.model_validate(design)

    def get_dream_gallery(self) -> DreamGalleryResponse:
        return companion_mock.mock_dream_gallery()
