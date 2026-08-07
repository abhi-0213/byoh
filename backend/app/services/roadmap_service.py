"""Auto-generate construction roadmap on project creation — scope-aware."""

from __future__ import annotations

from sqlalchemy.orm import Session, joinedload

from app.models.companion import RoadmapChecklistItem, RoadmapStage
from app.models.enums import ProjectScope
from app.models.project import Project
from app.models.project_category import ProjectCategory
from app.schemas.ai import AICostEstimateRequest, ServiceQuantity

FULL_BUILD_SLUGS = frozenset(
    {"permissions", "architect", "structural-design", "soil-test", "foundation", "brick-work"}
)

ROADMAP_TEMPLATE: list[dict] = [
    {
        "phase": "Pre Construction",
        "name": "Permissions",
        "slug": "permissions",
        "description": "Obtain building plan sanction, municipal approvals, and NOCs before breaking ground.",
        "budget_pct": 0.015,
        "duration_days": 45,
        "dependencies": [],
        "checklist": ["Building plan submission", "Municipal approval", "NOC from neighbours", "Fire NOC if applicable"],
    },
    {
        "phase": "Pre Construction",
        "name": "Architect",
        "slug": "architect",
        "description": "Finalize floor plans, elevations, and working drawings with your architect.",
        "budget_pct": 0.025,
        "duration_days": 30,
        "dependencies": ["permissions"],
        "checklist": ["Concept design approval", "Working drawings", "3D elevation review", "Vastu review (optional)"],
    },
    {
        "phase": "Pre Construction",
        "name": "Structural Design",
        "slug": "structural-design",
        "description": "Structural engineer prepares footing, column, and slab designs.",
        "budget_pct": 0.012,
        "duration_days": 14,
        "dependencies": ["architect"],
        "checklist": ["Soil report review", "Structural drawings", "Bar bending schedule", "Engineer sign-off"],
    },
    {
        "phase": "Pre Construction",
        "name": "Soil Test",
        "slug": "soil-test",
        "description": "Geotechnical investigation to determine foundation type and depth.",
        "budget_pct": 0.005,
        "duration_days": 3,
        "dependencies": [],
        "checklist": ["Book soil testing agency", "Bore holes completed", "Report received", "Shared with structural engineer"],
    },
    {
        "phase": "Pre Construction",
        "name": "Borewell",
        "slug": "borewell",
        "description": "Drill borewell and test yield before construction intensifies.",
        "budget_pct": 0.008,
        "duration_days": 5,
        "dependencies": [],
        "checklist": ["Hydrogeological survey", "Drilling completed", "Yield test", "Motor and piping installed"],
    },
    {
        "phase": "Construction",
        "name": "Foundation",
        "slug": "foundation",
        "description": "Excavation, PCC, footings, and foundation work per structural design.",
        "budget_pct": 0.08,
        "duration_days": 21,
        "dependencies": ["soil-test", "structural-design"],
        "checklist": ["Soil test verified", "Excavation", "PCC", "Steel inspection", "Footings cast", "Backfilling"],
    },
    {
        "phase": "Construction",
        "name": "Columns",
        "slug": "columns",
        "description": "Column raising, formwork, and vertical structural work.",
        "budget_pct": 0.07,
        "duration_days": 18,
        "dependencies": ["foundation"],
        "checklist": ["Column rebar inspection", "Formwork check", "Column casting", "Curing period observed"],
    },
    {
        "phase": "Construction",
        "name": "Slab",
        "slug": "slab",
        "description": "Roof slab casting with proper curing and waterproofing prep.",
        "budget_pct": 0.09,
        "duration_days": 14,
        "dependencies": ["columns"],
        "checklist": ["Slab rebar inspection", "Electrical conduits in slab", "Plumbing sleeves", "Slab cast", "Curing 14 days"],
    },
    {
        "phase": "Construction",
        "name": "Brick Work",
        "slug": "brick-work",
        "description": "Internal and external wall construction with lintels.",
        "budget_pct": 0.1,
        "duration_days": 28,
        "dependencies": ["slab"],
        "checklist": ["Block/brick delivery", "Wall layout marking", "Window/door openings", "Lintel casting", "Cavity walls if applicable"],
    },
    {
        "phase": "Construction",
        "name": "Plastering",
        "slug": "plastering",
        "description": "Internal and external plaster with proper curing before MEP finishes.",
        "budget_pct": 0.06,
        "duration_days": 21,
        "dependencies": ["brick-work"],
        "checklist": ["Electrical conduits complete", "Plumbing rough-in complete", "Internal plaster", "External plaster", "Curing 7 days"],
    },
    {
        "phase": "Construction",
        "name": "Electrical",
        "slug": "electrical",
        "description": "Wiring, panels, switches, and fixture points throughout the home.",
        "budget_pct": 0.055,
        "duration_days": 14,
        "dependencies": ["plastering"],
        "checklist": ["Conduit inspection", "Wiring pulled", "DB panel installed", "Switch plates", "Earthing verified"],
    },
    {
        "phase": "Construction",
        "name": "Plumbing",
        "slug": "plumbing",
        "description": "Water supply, drainage, and bathroom rough-in work.",
        "budget_pct": 0.05,
        "duration_days": 12,
        "dependencies": ["plastering"],
        "checklist": ["Hot/cold lines", "Drainage lines", "Pressure test", "Bathroom waterproofing", "Fittings ordered"],
    },
    {
        "phase": "Construction",
        "name": "Flooring",
        "slug": "flooring",
        "description": "Tile, granite, or wood flooring after waterproofing and curing.",
        "budget_pct": 0.08,
        "duration_days": 14,
        "dependencies": ["plumbing", "electrical"],
        "checklist": ["Tile selection finalized", "Order tiles (lead time)", "Floor leveling", "Tile laying", "Grouting"],
    },
    {
        "phase": "Construction",
        "name": "Painting",
        "slug": "painting",
        "description": "Putty, primer, and paint coats after flooring protection.",
        "budget_pct": 0.04,
        "duration_days": 14,
        "dependencies": ["flooring"],
        "checklist": ["Putty application", "Primer coat", "First coat", "Second coat", "Touch-ups after fixtures"],
    },
    {
        "phase": "Construction",
        "name": "Kitchen",
        "slug": "kitchen",
        "description": "Modular kitchen design, fabrication, and installation.",
        "budget_pct": 0.07,
        "duration_days": 21,
        "dependencies": ["flooring", "plumbing"],
        "checklist": ["Final measurements", "Design approval", "Factory production", "Countertop install", "Appliance cutouts"],
    },
    {
        "phase": "Construction",
        "name": "Wardrobes",
        "slug": "wardrobes",
        "description": "Bedroom and storage wardrobe fabrication and installation.",
        "budget_pct": 0.045,
        "duration_days": 14,
        "dependencies": ["flooring", "painting"],
        "checklist": ["Room-wise measurements", "Material selection", "Factory production", "Installation", "Hardware check"],
    },
    {
        "phase": "Construction",
        "name": "Bathrooms",
        "slug": "bathrooms",
        "description": "Sanitaryware, fittings, and bathroom finishing.",
        "budget_pct": 0.05,
        "duration_days": 10,
        "dependencies": ["plumbing", "flooring"],
        "checklist": ["Fittings procured", "CP fittings installed", "Sanitaryware installed", "Shower enclosures", "Final silicone"],
    },
    {
        "phase": "Construction",
        "name": "Lighting",
        "slug": "lighting",
        "description": "Ambient, task, and accent lighting installation.",
        "budget_pct": 0.025,
        "duration_days": 7,
        "dependencies": ["electrical", "painting"],
        "checklist": ["Fixture selection", "Ceiling lights", "Wall lights", "Dimmer switches", "Final testing"],
    },
    {
        "phase": "Exterior",
        "name": "Landscaping",
        "slug": "landscaping",
        "description": "Garden, driveway, and outdoor finishing touches.",
        "budget_pct": 0.03,
        "duration_days": 10,
        "dependencies": ["painting"],
        "checklist": ["Landscape plan", "Planting", "Paving/driveway", "Outdoor lighting", "Irrigation if needed"],
    },
    {
        "phase": "Completion",
        "name": "Final Inspection",
        "slug": "completion",
        "description": "Snag list, quality inspection, and handover documentation.",
        "budget_pct": 0.01,
        "duration_days": 7,
        "dependencies": ["kitchen", "bathrooms", "lighting"],
        "checklist": ["Snag list walkthrough", "Fix punch items", "Deep cleaning", "Completion certificate", "Home passport created"],
    },
]

# Focused roadmaps for partial-work projects (budget_pct sums to 1.0 per service)
PARTIAL_SERVICE_ROADMAPS: dict[str, list[dict]] = {
    "windows": [
        {
            "phase": "Planning",
            "name": "Site Survey & Measurements",
            "slug": "window-survey",
            "description": "Measure every opening — width, height, sill level, wall thickness, and lintel condition.",
            "budget_pct": 0.02,
            "duration_days": 1,
            "dependencies": [],
            "checklist": ["Measure each opening accurately", "Note UPVC/aluminum depth needed", "Check lintel and sill level", "Photo existing windows", "Confirm total window count"],
        },
        {
            "phase": "Planning",
            "name": "Choose Type & Compare Quotes",
            "slug": "window-quotes",
            "description": "Select window type (UPVC, aluminum, sliding/casement) and get at least 3 vendor quotes.",
            "budget_pct": 0.03,
            "duration_days": 3,
            "dependencies": ["window-survey"],
            "checklist": ["Compare UPVC vs aluminum", "Check glass type (clear/toughened/DGU)", "Review mesh & hardware", "Get 3 written quotes", "Verify warranty terms"],
        },
        {
            "phase": "Procurement",
            "name": "Order & Production",
            "slug": "window-order",
            "description": "Place order after finalizing profiles, glass, and colour — typical lead time 2–4 weeks.",
            "budget_pct": 0.75,
            "duration_days": 14,
            "dependencies": ["window-quotes"],
            "checklist": ["Sign purchase order", "Pay advance (usually 50%)", "Confirm delivery date", "Verify profile & glass specs on invoice", "Track factory production"],
        },
        {
            "phase": "Installation",
            "name": "Frame Fix & Alignment",
            "slug": "window-install",
            "description": "Fix window frames with packers, level and plumb each unit, fix with fasteners.",
            "budget_pct": 0.12,
            "duration_days": 1,
            "dependencies": ["window-order"],
            "checklist": ["Remove old windows safely", "Prepare openings", "Fix frames with packers", "Check diagonal & operation", "Foam fill gaps"],
        },
        {
            "phase": "Installation",
            "name": "Glazing, Sealing & Hardware",
            "slug": "window-finish",
            "description": "Install glass panels, mesh, handles, locks, and silicone seal all edges.",
            "budget_pct": 0.06,
            "duration_days": 1,
            "dependencies": ["window-install"],
            "checklist": ["Install glass & mesh shutters", "Fit handles and locks", "Silicone seal interior & exterior", "Test smooth operation", "Clean and protect frames"],
        },
        {
            "phase": "Completion",
            "name": "Inspection & Handover",
            "slug": "window-handover",
            "description": "Water test, operation check, and collect warranty documentation.",
            "budget_pct": 0.02,
            "duration_days": 1,
            "dependencies": ["window-finish"],
            "checklist": ["Water spray test at joints", "Check all locks & mesh", "Collect warranty card", "Final payment after sign-off", "Save specs in Home Passport"],
        },
    ],
    "doors": [
        {
            "phase": "Planning",
            "name": "Measure & Select Door Type",
            "slug": "door-survey",
            "description": "Measure door openings and choose main, bedroom, and bathroom door types.",
            "budget_pct": 0.05,
            "duration_days": 1,
            "dependencies": [],
            "checklist": ["Measure each opening", "Choose flush/panel/main door design", "Select frame material", "Note lock & hinge requirements"],
        },
        {
            "phase": "Planning",
            "name": "Quotes & Material Selection",
            "slug": "door-quotes",
            "description": "Compare vendor quotes for doors, frames, and hardware.",
            "budget_pct": 0.05,
            "duration_days": 3,
            "dependencies": ["door-survey"],
            "checklist": ["Get 3 quotes", "Compare core material (flush/block)", "Check hardware brand", "Confirm delivery timeline"],
        },
        {
            "phase": "Procurement",
            "name": "Order Doors & Frames",
            "slug": "door-order",
            "description": "Place order — factory doors typically need 2–3 weeks.",
            "budget_pct": 0.70,
            "duration_days": 14,
            "dependencies": ["door-quotes"],
            "checklist": ["Confirm sizes on PO", "Pay advance", "Order handles & locks", "Track production"],
        },
        {
            "phase": "Installation",
            "name": "Frame & Door Installation",
            "slug": "door-install",
            "description": "Fix frames, hang doors, adjust gaps and operation.",
            "budget_pct": 0.15,
            "duration_days": 2,
            "dependencies": ["door-order"],
            "checklist": ["Fix frames plumb", "Hang all shutters", "Adjust gaps (3mm standard)", "Fit locks & handles", "Test latching"],
        },
        {
            "phase": "Completion",
            "name": "Final Check",
            "slug": "door-handover",
            "description": "Snag check and handover.",
            "budget_pct": 0.05,
            "duration_days": 1,
            "dependencies": ["door-install"],
            "checklist": ["Check all doors operate smoothly", "Verify lock alignment", "Touch-up polish if needed", "Collect warranty"],
        },
    ],
    "painting": [
        {
            "phase": "Planning",
            "name": "Surface Assessment & Colour Selection",
            "slug": "paint-plan",
            "description": "Assess wall condition, choose colours, and estimate paint quantity.",
            "budget_pct": 0.05,
            "duration_days": 2,
            "dependencies": [],
            "checklist": ["Check wall cracks & moisture", "Select colour palette", "Decide putty scope", "Calculate paint quantity"],
        },
        {
            "phase": "Planning",
            "name": "Get Painter Quotes",
            "slug": "paint-quotes",
            "description": "Compare labour rates and material brands from 2–3 painters.",
            "budget_pct": 0.05,
            "duration_days": 2,
            "dependencies": ["paint-plan"],
            "checklist": ["Get itemized quotes", "Confirm brand (Asian/Berger/Nerolac)", "Agree on coats & putty", "Set start date"],
        },
        {
            "phase": "Execution",
            "name": "Surface Prep & Putty",
            "slug": "paint-prep",
            "description": "Crack repair, sanding, and putty application with curing time.",
            "budget_pct": 0.20,
            "duration_days": 3,
            "dependencies": ["paint-quotes"],
            "checklist": ["Crack repair", "Sand rough areas", "Apply putty", "Allow 48hr curing", "Light sanding"],
        },
        {
            "phase": "Execution",
            "name": "Primer & Paint Coats",
            "slug": "paint-coats",
            "description": "Primer coat followed by 2 finish coats.",
            "budget_pct": 0.60,
            "duration_days": 5,
            "dependencies": ["paint-prep"],
            "checklist": ["Apply primer", "First coat", "Second coat", "Cut-in edges neatly", "Protect flooring"],
        },
        {
            "phase": "Completion",
            "name": "Touch-ups & Handover",
            "slug": "paint-handover",
            "description": "Final touch-ups and record paint codes for future maintenance.",
            "budget_pct": 0.10,
            "duration_days": 1,
            "dependencies": ["paint-coats"],
            "checklist": ["Touch-up missed spots", "Remove masking", "Save paint codes", "Final walkthrough"],
        },
    ],
    "flooring": [
        {
            "phase": "Planning",
            "name": "Tile Selection & Quantity",
            "slug": "floor-plan",
            "description": "Choose tile/vitrified/granite, calculate boxes with wastage.",
            "budget_pct": 0.05,
            "duration_days": 2,
            "dependencies": [],
            "checklist": ["Select tile size & finish", "Calculate boxes + 10% wastage", "Plan laying pattern", "Check floor level"],
        },
        {
            "phase": "Procurement",
            "name": "Order Tiles & Adhesive",
            "slug": "floor-order",
            "description": "Place tile order — allow 1–2 weeks for delivery.",
            "budget_pct": 0.55,
            "duration_days": 10,
            "dependencies": ["floor-plan"],
            "checklist": ["Order tiles", "Buy adhesive & spacers", "Arrange delivery to site", "Verify shade/batch number"],
        },
        {
            "phase": "Execution",
            "name": "Floor Prep & Laying",
            "slug": "floor-lay",
            "description": "Level surface, lay tiles with spacers, allow setting time.",
            "budget_pct": 0.30,
            "duration_days": 4,
            "dependencies": ["floor-order"],
            "checklist": ["Level subfloor", "Dry layout check", "Lay tiles with spacers", "Check alignment diagonals"],
        },
        {
            "phase": "Completion",
            "name": "Grouting & Cleaning",
            "slug": "floor-finish",
            "description": "Grout joints, clean, and protect until handover.",
            "budget_pct": 0.10,
            "duration_days": 2,
            "dependencies": ["floor-lay"],
            "checklist": ["Grout all joints", "Clean haze", "Silicone wet areas", "Save spare tiles"],
        },
    ],
    "kitchen": [
        {
            "phase": "Planning",
            "name": "Design & Measurements",
            "slug": "kitchen-design",
            "description": "Finalize L/U/parallel layout, appliances, and storage.",
            "budget_pct": 0.05,
            "duration_days": 3,
            "dependencies": [],
            "checklist": ["Final kitchen measurements", "Choose layout", "Pick shutter finish", "Plan appliance cutouts"],
        },
        {
            "phase": "Planning",
            "name": "Compare Modular Kitchen Quotes",
            "slug": "kitchen-quotes",
            "description": "Get quotes from 2–3 modular kitchen vendors.",
            "budget_pct": 0.05,
            "duration_days": 4,
            "dependencies": ["kitchen-design"],
            "checklist": ["Compare carcass material", "Check hardware (Hettich/Blum)", "Review warranty", "Confirm timeline"],
        },
        {
            "phase": "Procurement",
            "name": "Production & Delivery",
            "slug": "kitchen-production",
            "description": "Factory fabrication — typically 3–4 weeks.",
            "budget_pct": 0.70,
            "duration_days": 21,
            "dependencies": ["kitchen-quotes"],
            "checklist": ["Approve 3D design", "Pay advance", "Track production", "Schedule delivery"],
        },
        {
            "phase": "Installation",
            "name": "Install & Countertop",
            "slug": "kitchen-install",
            "description": "Assemble modules, fit countertop, connect sink & hob cutouts.",
            "budget_pct": 0.15,
            "duration_days": 3,
            "dependencies": ["kitchen-production"],
            "checklist": ["Install base & wall units", "Fit countertop", "Cut sink & hob holes", "Adjust shutters", "Fit handles"],
        },
        {
            "phase": "Completion",
            "name": "Snag & Handover",
            "slug": "kitchen-handover",
            "description": "Test all drawers, soft-close, and collect warranty.",
            "budget_pct": 0.05,
            "duration_days": 1,
            "dependencies": ["kitchen-install"],
            "checklist": ["Test all drawers & hinges", "Check alignment", "Collect warranty card", "Save design in Home Passport"],
        },
    ],
}


def _generic_partial_roadmap(service_name: str, slug: str) -> list[dict]:
    return [
        {
            "phase": "Planning",
            "name": f"{service_name} — Scope & Quotes",
            "slug": f"{slug}-plan",
            "description": f"Define scope for {service_name.lower()} and compare vendor quotes.",
            "budget_pct": 0.10,
            "duration_days": 3,
            "dependencies": [],
            "checklist": ["Confirm scope & measurements", "Get 2–3 quotes", "Compare materials & warranty", "Agree timeline"],
        },
        {
            "phase": "Execution",
            "name": f"{service_name} — Work",
            "slug": f"{slug}-work",
            "description": f"Complete the {service_name.lower()} work as per agreed specification.",
            "budget_pct": 0.75,
            "duration_days": 5,
            "dependencies": [f"{slug}-plan"],
            "checklist": ["Procure materials", "Start work on schedule", "Mid-work quality check", "Address any snags"],
        },
        {
            "phase": "Completion",
            "name": f"{service_name} — Inspection",
            "slug": f"{slug}-done",
            "description": "Final inspection, payment, and documentation.",
            "budget_pct": 0.15,
            "duration_days": 1,
            "dependencies": [f"{slug}-work"],
            "checklist": ["Final walkthrough", "Fix punch items", "Collect bills & warranty", "Sign off work"],
        },
    ]


def _is_partial_project(project: Project) -> bool:
    scope = project.project_scope
    if isinstance(scope, ProjectScope):
        return scope == ProjectScope.PARTIAL_WORK
    return (scope or "full_build") == ProjectScope.PARTIAL_WORK.value


def _load_project(db: Session, project_id: int) -> Project | None:
    return (
        db.query(Project)
        .options(joinedload(Project.project_categories).joinedload(ProjectCategory.category))
        .filter(Project.id == project_id)
        .first()
    )


def _service_slugs(project: Project) -> list[tuple[str, str]]:
    """Return (slug, display_name) pairs in selection order."""
    out: list[tuple[str, str]] = []
    for pc in project.project_categories or []:
        if pc.category:
            out.append((pc.category.slug, pc.category.name))
    return out


def _scope_summary(project: Project) -> str:
    services = _service_slugs(project)
    if not services:
        return "Selected services"
    scope = project.scope_data or {}
    quantities = scope.get("service_quantities") or []
    parts: list[str] = []
    for slug, name in services:
        sq = next((q for q in quantities if q.get("slug") == slug), None)
        if sq:
            details = sq.get("details") or {}
            if slug == "windows":
                n = details.get("window_count", sq.get("quantity", project.built_up_area))
                parts.append(f"{name}: {int(n)} windows")
            elif slug == "doors":
                d = details
                n = sum(int(d.get(k, 0) or 0) for k in ("main_doors", "bedroom_doors", "bathroom_doors", "other_doors"))
                parts.append(f"{name}: {n or sq.get('quantity', '?')} doors")
            elif details.get("paint_area_sqft") or details.get("floor_area_sqft"):
                area = details.get("paint_area_sqft") or details.get("floor_area_sqft")
                parts.append(f"{name}: {area} sq ft")
            else:
                parts.append(name)
        else:
            parts.append(name)
    return " · ".join(parts)


def _partial_budget(db: Session, project: Project) -> float:
    from app.services.ai_fallback import partial_cost_estimate

    services = _service_slugs(project)
    if not services:
        return max(project.budget or 0, 25000)

    categories = []
    for pc in project.project_categories or []:
        if pc.category:
            c = pc.category
            categories.append(
                {
                    "id": c.id,
                    "name": c.name,
                    "slug": c.slug,
                    "estimated_cost_min": c.estimated_cost_min,
                    "estimated_cost_max": c.estimated_cost_max,
                }
            )

    scope = project.scope_data or {}
    raw_qty = scope.get("service_quantities") or []
    service_quantities = [ServiceQuantity(**q) for q in raw_qty if isinstance(q, dict)]

    req = AICostEstimateRequest(
        plot_size=project.plot_size,
        built_up_area=project.built_up_area,
        floors=project.floors,
        city=project.city,
        budget=project.budget,
        project_scope="partial_work",
        category_ids=[c["id"] for c in categories],
        service_quantities=service_quantities,
    )
    result = partial_cost_estimate(req, categories)
    if result.total_estimate > 0:
        return result.total_estimate
    return project.budget or 50000


def _full_build_budget(project: Project) -> float:
    if project.budget and project.budget > 0:
        return project.budget
    rate = 2200 if project.city.lower() in {"mumbai", "delhi", "bangalore", "bengaluru", "hyderabad", "chennai", "pune", "kolkata"} else 1650
    return project.built_up_area * rate


def _build_partial_template(project: Project) -> list[dict]:
    services = _service_slugs(project)
    if not services:
        return _generic_partial_roadmap("Your Work", "service")

    template: list[dict] = []
    for slug, name in services:
        stages = PARTIAL_SERVICE_ROADMAPS.get(slug) or _generic_partial_roadmap(name, slug)
        template.extend(stages)
    return template


def _roadmap_is_stale(db: Session, project: Project) -> bool:
    slugs = {
        s.slug
        for s in db.query(RoadmapStage).filter(RoadmapStage.project_id == project.id).all()
    }
    if not slugs:
        return False
    partial = _is_partial_project(project)
    has_full_stages = bool(slugs & FULL_BUILD_SLUGS)
    has_partial_stages = any(s.startswith("window-") or s.startswith("door-") or s.endswith("-plan") for s in slugs)
    if partial and has_full_stages:
        return True
    if not partial and has_partial_stages and not has_full_stages:
        return True
    return False


def _clear_roadmap(db: Session, project_id: int) -> None:
    stages = db.query(RoadmapStage).filter(RoadmapStage.project_id == project_id).all()
    for stage in stages:
        db.delete(stage)
    db.commit()


def _persist_stages(db: Session, project_id: int, template: list[dict], total_budget: float) -> None:
    weight_sum = sum(s["budget_pct"] for s in template) or 1.0
    for i, stage_def in enumerate(template):
        budget_share = stage_def["budget_pct"] / weight_sum
        stage = RoadmapStage(
            project_id=project_id,
            phase=stage_def["phase"],
            name=stage_def["name"],
            slug=stage_def["slug"],
            description=stage_def["description"],
            estimated_budget=round(total_budget * budget_share, 2),
            estimated_duration_days=stage_def["duration_days"],
            progress=0,
            status="upcoming" if i == 0 else "pending",
            dependencies=stage_def["dependencies"],
            sort_order=i,
        )
        db.add(stage)
        db.flush()
        for j, item_title in enumerate(stage_def["checklist"]):
            db.add(
                RoadmapChecklistItem(
                    stage_id=stage.id,
                    title=item_title,
                    completed=False,
                    sort_order=j,
                )
            )
    db.commit()


def generate_roadmap(db: Session, project: Project) -> None:
    """Create scope-appropriate roadmap with checklists."""
    project = _load_project(db, project.id) or project
    existing = db.query(RoadmapStage).filter(RoadmapStage.project_id == project.id).count()
    if existing > 0:
        if _roadmap_is_stale(db, project):
            _clear_roadmap(db, project.id)
        else:
            return

    if _is_partial_project(project):
        template = _build_partial_template(project)
        total_budget = _partial_budget(db, project)
    else:
        template = ROADMAP_TEMPLATE
        total_budget = _full_build_budget(project)

    _persist_stages(db, project.id, template, total_budget)


def roadmap_meta(project: Project) -> dict:
    """Metadata for API responses."""
    partial = _is_partial_project(project)
    return {
        "roadmap_type": "partial_work" if partial else "full_build",
        "scope_summary": _scope_summary(project) if partial else f"Full home build · {project.built_up_area:,.0f} sq ft",
        "service_slugs": [s[0] for s in _service_slugs(project)],
    }
