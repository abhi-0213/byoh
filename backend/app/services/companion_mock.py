"""Mock intelligent responses for Wenestu AI Companion — no external AI yet."""

from datetime import date, timedelta
from typing import Any

from app.models.project import Project
from app.schemas.companion import (
    AnalyticsResponse,
    BenchmarkMetric,
    BenchmarkResponse,
    BudgetOptimizerResponse,
    DreamDesign,
    DreamGalleryResponse,
    ForgettingItem,
    ForgettingResponse,
    HealthMetric,
    HomeHealthResponse,
    HomePassportResponse,
    InspectIssue,
    InspectResponse,
    KnowledgeArticle,
    KnowledgeResponse,
    MaintenanceItem,
    MaintenanceResponse,
    MaterialCalcResponse,
    PassportSection,
    SavingsSuggestion,
    TimelineTrackItem,
    ConstructionTimelineResponse,
    VendorRecommendation,
    VendorRecommendationsResponse,
    VastuResponse,
    VastuRoomAnalysis,
)


def mock_reminders(project: Project) -> list[dict[str, Any]]:
    today = date.today()
    return [
        {
            "title": "Order tiles next week",
            "message": "Flooring stage is approaching. Premium tiles have 2–3 week lead time — place order now to avoid delays.",
            "due_date": today + timedelta(days=7),
            "priority": "high",
            "category": "materials",
        },
        {
            "title": "Electrical conduits before plastering",
            "message": "Ensure all electrical conduits and junction boxes are complete and inspected before plastering begins.",
            "due_date": today + timedelta(days=3),
            "priority": "critical",
            "category": "construction",
        },
        {
            "title": "Buy bathroom fittings before plumbing completion",
            "message": "Procure CP fittings and sanitaryware now. Delays in delivery often stall bathroom finishing.",
            "due_date": today + timedelta(days=14),
            "priority": "medium",
            "category": "procurement",
        },
        {
            "title": "Waterproof terrace before flooring",
            "message": "Terrace and bathroom waterproofing must pass ponding test before any floor tiles are laid.",
            "due_date": today + timedelta(days=10),
            "priority": "high",
            "category": "quality",
        },
        {
            "title": "Schedule painting after putty curing",
            "message": "Allow minimum 48 hours curing after putty application before primer coat.",
            "due_date": today + timedelta(days=21),
            "priority": "medium",
            "category": "finishing",
        },
    ]


def mock_quote_analysis(filename: str, project: Project) -> dict[str, Any]:
    area = project.built_up_area
    return {
        "filename": filename,
        "total_cost": 485000,
        "labour_cost": 142000,
        "material_cost": 298000,
        "overhead": 45000,
        "hidden_charges": [
            {"item": "Transport not included", "amount": 12000, "severity": "medium"},
            {"item": "Wastage markup above 5%", "amount": 8500, "severity": "low"},
        ],
        "warranty_missing": ["No waterproofing warranty clause", "Tile installation warranty not specified"],
        "market_comparison": {
            "status": "above_market",
            "difference_pct": 12,
            "market_range": {"min": 380000, "max": 450000},
        },
        "suspicious_items": [
            {"item": "Premium tile rate ₹95/sqft", "market_rate": 72, "flag": "15% above market"},
            {"item": "Labour rate for flooring", "market_rate": 45, "flag": "Unusually high for " + project.city},
        ],
        "recommendation": "Negotiate tile supply rate and request itemized labour breakdown. Consider getting 2 more quotes.",
        "confidence": 0.87,
    }


def mock_material_calc(calc_type: str, length: float, width: float, height: float, wastage: float, grade: str) -> MaterialCalcResponse:
    area = length * width if width > 0 else length
    w_factor = 1 + wastage / 100
    rates = {
        "tiles": (area * w_factor / 1.75, "boxes (2×2 ft)", 450, 850),
        "paint": (area * w_factor / 120, "liters", 180, 420),
        "granite": (area * w_factor, "sq ft", 120, 280),
        "false-ceiling": (area * w_factor, "sq ft", 85, 165),
        "wallpaper": (area * w_factor, "rolls", 800, 2200),
        "wood": (length * w_factor, "running ft", 350, 950),
        "electrical-wiring": (length * w_factor * 2, "meters", 45, 120),
        "plumbing-pipes": (length * w_factor, "meters", 80, 200),
    }
    qty, unit, rmin, rmax = rates.get(calc_type, (area, "units", 100, 300))
    grade_mult = {"economy": 0.85, "standard": 1.0, "premium": 1.35, "luxury": 1.8}.get(grade, 1.0)
    return MaterialCalcResponse(
        calc_type=calc_type,
        quantity=round(qty, 1),
        unit=unit,
        estimated_cost_min=round(qty * rmin * grade_mult),
        estimated_cost_max=round(qty * rmax * grade_mult),
        breakdown={"area_sqft": round(area, 1), "wastage_pct": wastage, "grade": grade},
        notes=f"Approximate quantities for {calc_type.replace('-', ' ')}. Add 5–10% buffer for cuts and breakage.",
    )


def mock_inspect(note: str, area: str) -> InspectResponse:
    return InspectResponse(
        summary="AI quality scan completed. 2 items need attention before proceeding to next stage.",
        overall_score=78.5,
        issues=[
            InspectIssue(issue="Uneven tile alignment in corner joints", severity="medium", confidence=0.91, recommendation="Re-lay affected tiles within 3×3 ft area before grouting"),
            InspectIssue(issue="Grout gap inconsistency (2–4mm variation)", severity="low", confidence=0.84, recommendation="Use spacers consistently; re-grout uneven sections"),
            InspectIssue(issue="Possible waterproofing risk at floor-wall junction", severity="high", confidence=0.76, recommendation="Apply additional coat at junction; conduct ponding test"),
        ],
        passed_checks=["No visible wall cracks", "Electrical cover plates present", "Paint finish uniform on main walls"],
    )


def mock_home_passport(project: Project) -> HomePassportResponse:
    return HomePassportResponse(
        project_id=project.id,
        project_name=project.name,
        completion_date=None,
        sections=[
            PassportSection(title="Invoices & Bills", items=[{"name": "Foundation invoice", "date": "2025-11-12"}, {"name": "Tile purchase bill", "date": "2026-01-08"}]),
            PassportSection(title="Warranty Cards", items=[{"item": "Water pump", "warranty": "2 years"}, {"item": "Modular kitchen", "warranty": "10 years"}]),
            PassportSection(title="Paint & Materials", items=[{"paint": "Asian Paints Royale — Ivory Mist", "code": "8142"}, {"tiles": "Kajaria Vitrum — Living room"}]),
            PassportSection(title="Drawings & Plans", items=[{"type": "Floor plan", "version": "Rev 3"}, {"type": "Electrical layout", "version": "Rev 2"}]),
            PassportSection(title="Site Photos", items=[{"stage": "Foundation", "count": 12}, {"stage": "Finishing", "count": 28}]),
            PassportSection(title="Certificates", items=[{"name": "Completion certificate", "status": "Pending"}]),
        ],
    )


def mock_home_health(project: Project) -> HomeHealthResponse:
    budget_score = 72 if project.budget else 65
    return HomeHealthResponse(
        project_id=project.id,
        overall_score=74,
        metrics=[
            HealthMetric(label="Budget Health", score=budget_score, status="good", insight="Tracking 8% under budget at current stage"),
            HealthMetric(label="Timeline Health", score=68, status="warning", insight="Flooring stage 5 days behind — tile delivery delayed"),
            HealthMetric(label="Quality Health", score=82, status="excellent", insight="Last 3 inspections passed with minor snags only"),
            HealthMetric(label="Documentation", score=58, status="warning", insight="Upload structural drawings and waterproofing warranty"),
            HealthMetric(label="Overall Progress", score=project.progress or 35, status="good", insight=f"Currently in {project.construction_stage.value} stage"),
        ],
    )


def mock_budget_optimizer(project: Project) -> BudgetOptimizerResponse:
    suggestions = [
        SavingsSuggestion(
            category="Flooring",
            current_choice="Italian Marble",
            suggested_choice="Kajaria Premium vitrified tiles",
            estimated_saving=280000,
            quality_impact="Minimal — premium vitrified matches marble look",
            reason="Similar aesthetics at 40% lower cost with easier maintenance",
        ),
        SavingsSuggestion(
            category="Kitchen",
            current_choice="Imported acrylic shutters",
            suggested_choice="Premium laminate with soft-close",
            estimated_saving=95000,
            quality_impact="Low — Indian brands offer 10-year warranty",
            reason="Local fabrication reduces cost and service turnaround",
        ),
        SavingsSuggestion(
            category="Paint",
            current_choice="Single premium brand throughout",
            suggested_choice="Premium in living areas, standard in utility",
            estimated_saving=42000,
            quality_impact="None in visible areas",
            reason="Tier paint by room visibility",
        ),
    ]
    return BudgetOptimizerResponse(
        project_id=project.id,
        total_potential_saving=sum(s.estimated_saving for s in suggestions),
        suggestions=suggestions,
    )


def mock_timeline(stages: list) -> ConstructionTimelineResponse:
    items = []
    for s in stages:
        items.append(
            TimelineTrackItem(
                name=s.name,
                slug=s.slug,
                status=s.status if s.status in ("completed", "in_progress", "upcoming", "pending") else "pending",
                progress=s.progress,
                estimated_days=s.estimated_duration_days,
            )
        )
    overall = round(sum(s.progress for s in stages) / max(len(stages), 1))
    return ConstructionTimelineResponse(project_id=stages[0].project_id if stages else 0, overall_progress=overall, stages=items)


def mock_maintenance(project: Project) -> MaintenanceResponse:
    return MaintenanceResponse(
        project_id=project.id,
        maintenance_mode=project.maintenance_mode,
        items=[
            MaintenanceItem(task="Water tank cleaning", frequency="Every 6 months", next_due="Aug 2026", priority="high", estimated_cost=2500),
            MaintenanceItem(task="Exterior painting", frequency="Every 5 years", next_due="Mar 2028", priority="medium", estimated_cost=85000),
            MaintenanceItem(task="Roof waterproofing inspection", frequency="Annually", next_due="Jun 2026", priority="high", estimated_cost=5000),
            MaintenanceItem(task="AC service", frequency="Every 6 months", next_due="Sep 2026", priority="medium", estimated_cost=1800),
            MaintenanceItem(task="Solar panel cleaning", frequency="Quarterly", next_due="Apr 2026", priority="low", estimated_cost=1200),
            MaintenanceItem(task="Pest control", frequency="Every 4 months", next_due="Jul 2026", priority="medium", estimated_cost=3500),
            MaintenanceItem(task="Electrical safety inspection", frequency="Annually", next_due="Jan 2027", priority="high", estimated_cost=4000),
            MaintenanceItem(task="Water filter service", frequency="Every 6 months", next_due="Oct 2026", priority="medium", estimated_cost=2200),
        ],
    )


def mock_vastu() -> VastuResponse:
    return VastuResponse(
        summary="Your floor plan has strong Vastu fundamentals. A few room placements can be optimized.",
        overall_score=76,
        rooms=[
            VastuRoomAnalysis(room="Main Door", current="East-facing", ideal="East or North", score=90, suggestion="Excellent — promotes positive energy flow"),
            VastuRoomAnalysis(room="Kitchen", current="North-West", ideal="South-East", score=55, suggestion="Consider shifting stove to SE corner of current kitchen"),
            VastuRoomAnalysis(room="Master Bedroom", current="South-West", ideal="South-West", score=95, suggestion="Ideal placement for stability and rest"),
            VastuRoomAnalysis(room="Pooja Room", current="Not dedicated", ideal="North-East", score=40, suggestion="Dedicate NE corner — even a small niche works"),
            VastuRoomAnalysis(room="Toilets", current="North-East corner", ideal="West or South", score=35, suggestion="Avoid NE toilet — reposition if floor plan allows"),
        ],
        optional=True,
    )


def mock_benchmarks(city: str, area: int) -> BenchmarkResponse:
    return BenchmarkResponse(
        city=city,
        built_up_area=area,
        sample_size=847,
        metrics=[
            BenchmarkMetric(label="Average construction cost", value=area * 1850, unit="INR", percentile=52),
            BenchmarkMetric(label="Average flooring cost", value=area * 0.18 * 95, unit="INR", percentile=48),
            BenchmarkMetric(label="Average paint cost", value=area * 0.35 * 28, unit="INR", percentile=55),
            BenchmarkMetric(label="Average kitchen cost", value=285000, unit="INR", percentile=60),
        ],
        charts={
            "construction_cost_trend": [
                {"month": "Jan", "avg": 1780}, {"month": "Feb", "avg": 1795}, {"month": "Mar", "avg": 1820},
                {"month": "Apr", "avg": 1840}, {"month": "May", "avg": 1850}, {"month": "Jun", "avg": 1865},
            ],
            "category_breakdown": [
                {"category": "Structure", "pct": 42}, {"category": "Finishing", "pct": 28},
                {"category": "MEP", "pct": 18}, {"category": "Exterior", "pct": 12},
            ],
        },
    )


def mock_vendor_recommendations(project: Project) -> VendorRecommendationsResponse:
    return VendorRecommendationsResponse(
        project_id=project.id,
        stage=project.construction_stage.value,
        recommendations=[
            VendorRecommendation(vendor_id=1, name="BuildRight Contractors", match_score=94, specialization="Foundation & Structure", reason=f"Strong track record in {project.city} for homes {int(project.built_up_area)} sqft", estimated_quote="₹8–12L", availability="Available in 2 weeks"),
            VendorRecommendation(vendor_id=2, name="Premier Interiors", match_score=88, specialization="Modular Kitchen & Wardrobes", reason="Matches your finishing stage and budget tier", estimated_quote="₹4–6L", availability="Available now"),
            VendorRecommendation(vendor_id=3, name="AquaFlow Plumbing", match_score=85, specialization="Plumbing & Bathrooms", reason="Recommended before plastering — high ratings for rough-in work", estimated_quote="₹1.5–2.5L", availability="Available in 1 week"),
        ],
    )


def mock_forgetting(project: Project | None) -> ForgettingResponse:
    items = [
        ForgettingItem(item="Internet & LAN conduits", category="Electrical", urgency="High", cost_if_missed="₹25,000+ retrofit", when_to_plan="Before plastering"),
        ForgettingItem(item="Extra electrical sockets", category="Electrical", urgency="Medium", cost_if_missed="₹8,000 per room", when_to_plan="Before plastering"),
        ForgettingItem(item="EV charging point provision", category="Electrical", urgency="Medium", cost_if_missed="₹35,000 retrofit", when_to_plan="Before driveway/flooring"),
        ForgettingItem(item="Rainwater harvesting pit", category="Plumbing", urgency="High", cost_if_missed="₹40,000+", when_to_plan="During foundation"),
        ForgettingItem(item="Water softener provision", category="Plumbing", urgency="Low", cost_if_missed="₹15,000", when_to_plan="Before kitchen plumbing"),
        ForgettingItem(item="Terrace waterproofing", category="Waterproofing", urgency="Critical", cost_if_missed="₹80,000+ damage", when_to_plan="Before monsoon / flooring"),
        ForgettingItem(item="AC drain routing", category="MEP", urgency="High", cost_if_missed="₹12,000 per unit", when_to_plan="Before false ceiling"),
        ForgettingItem(item="Washing machine drainage", category="Plumbing", urgency="Medium", cost_if_missed="₹5,000", when_to_plan="Before bathroom tiles"),
        ForgettingItem(item="Future solar wiring conduit", category="Electrical", urgency="Medium", cost_if_missed="₹20,000", when_to_plan="Before slab / terrace"),
        ForgettingItem(item="CCTV conduits", category="Security", urgency="Medium", cost_if_missed="₹18,000", when_to_plan="Before plastering"),
        ForgettingItem(item="Gate motor wiring", category="Electrical", urgency="Low", cost_if_missed="₹10,000", when_to_plan="Before compound wall"),
        ForgettingItem(item="Water level sensors", category="Plumbing", urgency="Low", cost_if_missed="₹8,000", when_to_plan="During overhead tank install"),
    ]
    return ForgettingResponse(
        project_id=project.id if project else None,
        intro="People building similar homes often forget these — plan them now to avoid expensive retrofits later.",
        items=items,
        proactive_tip="Review this list at each construction stage. Most items cost 10× more to fix after plastering.",
    )


def mock_knowledge(topic: str | None = None, q: str | None = None) -> KnowledgeResponse:
    articles = [
        KnowledgeArticle(id="kb-1", title="Understanding RCC Foundation Types", topic="Construction Basics", excerpt="Learn when to choose isolated footings vs raft foundation.", read_time_min=8, tags=["foundation", "structure"]),
        KnowledgeArticle(id="kb-2", title="Vitrified vs Ceramic Tiles: Complete Guide", topic="Material Guides", excerpt="Compare durability, cost, and best use cases for every room.", read_time_min=12, tags=["tiles", "flooring"]),
        KnowledgeArticle(id="kb-3", title="Asian Paints vs Berger vs Nerolac", topic="Brand Comparisons", excerpt="Coverage, washability, and price comparison for Indian homes.", read_time_min=6, tags=["paint", "brands"]),
        KnowledgeArticle(id="kb-4", title="GHMC Building Permission Process", topic="Government Permissions", excerpt="Step-by-step guide for Hyderabad municipal approvals.", read_time_min=15, tags=["permissions", "hyderabad"]),
        KnowledgeArticle(id="kb-5", title="Realistic Construction Timeline for 2000 sqft", topic="Construction Timeline", excerpt="Month-by-month breakdown from planning to handover.", read_time_min=10, tags=["timeline", "planning"]),
        KnowledgeArticle(id="kb-6", title="10 Costly Mistakes First-Time Builders Make", topic="Common Mistakes", excerpt="Avoid budget overruns with these proven lessons.", read_time_min=7, tags=["mistakes", "budget"]),
        KnowledgeArticle(id="kb-7", title="How to Plan Your Construction Budget", topic="Budget Planning", excerpt="Allocate budget across structure, MEP, and finishing realistically.", read_time_min=9, tags=["budget", "planning"]),
        KnowledgeArticle(id="kb-8", title="Modular Kitchen Layout Guide", topic="Interior Design", excerpt="L-shaped vs U-shaped vs parallel — what works for Indian homes.", read_time_min=11, tags=["kitchen", "interior"]),
        KnowledgeArticle(id="kb-9", title="Post-Handover Maintenance Checklist", topic="Maintenance", excerpt="Keep your new home in top condition for decades.", read_time_min=5, tags=["maintenance", "care"]),
    ]
    if topic:
        articles = [a for a in articles if a.topic.lower() == topic.lower()]
    if q:
        ql = q.lower()
        articles = [a for a in articles if ql in a.title.lower() or ql in a.excerpt.lower() or any(ql in t for t in a.tags)]
    topics = list(dict.fromkeys(a.topic for a in articles))
    return KnowledgeResponse(topics=["Construction Basics", "Material Guides", "Brand Comparisons", "Government Permissions", "Construction Timeline", "Common Mistakes", "Budget Planning", "Interior Design", "Maintenance"], articles=articles)


def mock_analytics(project: Project) -> AnalyticsResponse:
    budget = project.budget or project.built_up_area * 1850
    used = budget * (project.progress / 100 if project.progress else 0.35)
    return AnalyticsResponse(
        project_id=project.id,
        budget_used_pct=round(used / budget * 100, 1) if budget else 0,
        budget_remaining=round(budget - used),
        construction_progress=project.progress or 35,
        upcoming_payments=[
            {"label": "Tile supplier — 50% advance", "amount": 85000, "due": "Apr 5"},
            {"label": "Electrician — milestone 2", "amount": 45000, "due": "Apr 12"},
            {"label": "Plumber — rough-in completion", "amount": 32000, "due": "Apr 18"},
        ],
        category_spending=[
            {"category": "Structure", "spent": round(used * 0.42), "budget": round(budget * 0.42)},
            {"category": "MEP", "spent": round(used * 0.18), "budget": round(budget * 0.18)},
            {"category": "Finishing", "spent": round(used * 0.25), "budget": round(budget * 0.28)},
            {"category": "Exterior", "spent": round(used * 0.05), "budget": round(budget * 0.12)},
        ],
        timeline_data=[
            {"month": "Jan", "planned": 15, "actual": 12},
            {"month": "Feb", "planned": 30, "actual": 28},
            {"month": "Mar", "planned": 45, "actual": 38},
            {"month": "Apr", "planned": 55, "actual": project.progress or 35},
        ],
    )


def mock_dream_gallery() -> DreamGalleryResponse:
    styles = ["Modern", "Luxury", "Traditional", "Minimal", "Industrial"]
    categories = ["Living Room", "Bedroom", "Kitchen", "Bathroom", "Exterior"]
    designs = [
        DreamDesign(id="d1", title="Open Plan Living", category="Living Room", style="Modern", image_url="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800", tags=["open-plan", "neutral"]),
        DreamDesign(id="d2", title="Luxury Master Suite", category="Bedroom", style="Luxury", image_url="https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=800", tags=["master", "warm"]),
        DreamDesign(id="d3", title="Minimal White Kitchen", category="Kitchen", style="Minimal", image_url="https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800", tags=["modular", "white"]),
        DreamDesign(id="d4", title="Spa Bathroom", category="Bathroom", style="Luxury", image_url="https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=800", tags=["spa", "marble"]),
        DreamDesign(id="d5", title="Contemporary Villa", category="Exterior", style="Modern", image_url="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800", tags=["villa", "facade"]),
        DreamDesign(id="d6", title="Traditional Courtyard", category="Exterior", style="Traditional", image_url="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800", tags=["courtyard", "indian"]),
        DreamDesign(id="d7", title="Industrial Loft", category="Living Room", style="Industrial", image_url="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800", tags=["loft", "exposed"]),
        DreamDesign(id="d8", title="Cozy Bedroom", category="Bedroom", style="Minimal", image_url="https://images.unsplash.com/photo-1615529328331-f8917597711f?w=800", tags=["cozy", "wood"]),
    ]
    return DreamGalleryResponse(categories=categories, styles=styles, designs=designs)
