"""Baseline and validation for construction cost estimates."""

from typing import Literal

from app.schemas.ai import (
    AICostEstimateRequest,
    AICostEstimateResponse,
    AIImageGenerationRequest,
    AIImageGenerationResponse,
    AIRecommendationRequest,
    AIRecommendationResponse,
    AIPhotoAnalyzeRequest,
    AIPhotoAnalyzeResponse,
    AIPhotoDetectedItem,
    ServiceQuantity,
)
from app.services.service_scope_catalog import (
    derive_quantity_from_details,
    detail_price_factor,
    effective_measure_type,
)
from app.services.service_measures import TIER_MULTIPLIERS, TYPICAL_COUNTS, default_quantity, get_measure

TIER1_CITIES = {"mumbai", "delhi", "bangalore", "bengaluru", "hyderabad", "chennai", "pune", "kolkata"}
CATEGORY_BASE_AREA = 1500.0

# Categories where cost scales strongly with work area (per-sqft pricing)
AREA_SENSITIVE = {
    "painting",
    "flooring",
    "false-ceiling",
    "exterior-paint",
    "waterproofing",
    "brickwork-plastering",
    "anti-termite-treatment",
}
# Fixed-ish packages (kitchen, wardrobes, civil milestones)
PACKAGE_CATEGORIES = {
    "kitchen",
    "wardrobes",
    "bathrooms",
    "doors",
    "windows",
    "architectural-design",
    "structural-engineering",
    "building-approvals",
    "soil-testing",
    "site-preparation",
    "foundation-rcc",
    "compound-wall-gate",
    "borewell-water-tank",
    "septic-drainage",
    "quality-inspection",
    "railings-staircase",
    "cleaning",
}

STAGE_RECOMMENDATIONS: dict[str, list[dict]] = {
    "planning": [
        {"category": "Architectural Design", "priority": "high", "reason": "Finalize floor plans before breaking ground.", "estimated_cost": 150000},
        {"category": "Soil Testing", "priority": "high", "reason": "Required for foundation design and structural safety.", "estimated_cost": 25000},
        {"category": "Permits & Approvals", "priority": "medium", "reason": "Municipal approvals avoid costly delays later.", "estimated_cost": 50000},
    ],
    "foundation": [
        {"category": "Structure & RCC", "priority": "high", "reason": "Complete footing and column work before monsoon.", "estimated_cost": 450000},
        {"category": "Waterproofing", "priority": "high", "reason": "Protect foundation from moisture ingress early.", "estimated_cost": 80000},
        {"category": "Plumbing Rough-in", "priority": "medium", "reason": "Plan pipe routes before slab casting.", "estimated_cost": 120000},
    ],
    "structure": [
        {"category": "Brick Work", "priority": "high", "reason": "Wall construction follows structural completion.", "estimated_cost": 350000},
        {"category": "Electrical Conduits", "priority": "high", "reason": "Embed conduits before plastering.", "estimated_cost": 180000},
        {"category": "Windows & Doors", "priority": "medium", "reason": "Order early — lead times can be 4–6 weeks.", "estimated_cost": 250000},
    ],
    "finishing": [
        {"category": "Flooring", "priority": "high", "reason": "Major visual impact — choose after paint samples.", "estimated_cost": 280000},
        {"category": "Kitchen", "priority": "high", "reason": "Modular kitchen needs precise measurements.", "estimated_cost": 350000},
        {"category": "Painting", "priority": "medium", "reason": "Interior paint after flooring and cabinetry.", "estimated_cost": 150000},
    ],
}


def sqft_rate(city: str) -> float:
    return 2200.0 if city.strip().lower() in TIER1_CITIES else 1650.0


def _area_factor(work_area: float) -> float:
    return max(0.25, min(2.5, work_area / CATEGORY_BASE_AREA))


def _scale_category_cost(slug: str, mid: float, area_factor: float) -> float:
    if slug in AREA_SENSITIVE:
        return mid * area_factor
    if slug in PACKAGE_CATEGORIES:
        return mid * max(0.55, min(1.45, area_factor**0.45))
    return mid * max(0.6, min(1.5, area_factor**0.65))


def _quantity_map(request: AICostEstimateRequest, categories: list[dict]) -> dict[str, ServiceQuantity]:
    by_slug = {q.slug: q for q in request.service_quantities if q.slug}
    by_id = {q.category_id: q for q in request.service_quantities}
    result: dict[str, ServiceQuantity] = {}
    for cat in categories:
        slug = cat["slug"]
        if slug in by_slug:
            result[slug] = by_slug[slug]
        elif cat["id"] in by_id:
            result[slug] = by_id[cat["id"]]
    return result


def _scale_with_measure(
    slug: str,
    mid: float,
    qty: ServiceQuantity | None,
    fallback_area: float,
    *,
    cost_min: float = 0,
    cost_max: float = 0,
) -> tuple[float, str]:
    details = dict(qty.details) if qty and qty.details else {}
    cfg = get_measure(slug)
    measure_type = cfg["type"]
    if details:
        measure_type = effective_measure_type(slug, details)
    elif qty and qty.measure_type != "none":
        measure_type = qty.measure_type

    if details:
        raw_q = derive_quantity_from_details(slug, details)
        detail_mult = detail_price_factor(slug, details)
    elif qty is not None:
        raw_q = float(qty.quantity) if qty.quantity else float(cfg.get("default", 1))
        detail_mult = 1.0
    else:
        raw_q = float(cfg.get("default", 1))
        detail_mult = 1.0

    if measure_type == "none":
        return mid * detail_mult, "standard package rate"

    if measure_type == "tier":
        tier = str(details.get("kitchen_layout", details.get("wardrobe_type", qty.quantity if qty else "medium"))).lower()
        mult = TIER_MULTIPLIERS.get(tier, 1.0) * detail_mult
        return mid * mult, f"{tier} scope (×{mult:.2f})"

    if measure_type == "count":
        count = max(1.0, raw_q)
        typical = TYPICAL_COUNTS.get(slug, max(count, 1))
        # Per-piece rate from market range — not whole-home mid × ratio
        per_unit = (cost_min + mid) / (2 * typical)
        scaled = per_unit * count * detail_mult
        floor = cost_min * (count / typical) * 0.85
        cap = cost_max * (count / typical) * 1.08
        scaled = max(floor, min(scaled, cap))
        unit = cfg.get("unit", "units")
        return scaled, f"{count:g} {unit} @ ₹{per_unit:,.0f}/each"

    area = raw_q if (details or (qty and measure_type == "area")) else fallback_area
    if measure_type == "area" and not details and qty and float(qty.quantity) > 0:
        area = float(qty.quantity)
    factor = _area_factor(area) * detail_mult
    scaled = _scale_category_cost(slug, mid, factor)
    return scaled, f"{area:,.0f} sq ft (×{factor:.2f})"


def _fill_quantities_from_request(
    request: AICostEstimateRequest,
    categories: list[dict],
    quantities: dict[str, ServiceQuantity],
) -> dict[str, ServiceQuantity]:
    """Infer unit counts from stored built_up_area when service_quantities missing."""
    for cat in categories:
        slug = cat["slug"]
        if slug in quantities:
            continue
        if get_measure(slug)["type"] != "count":
            continue
        if request.built_up_area <= 0 or request.built_up_area >= 200:
            continue
        count = request.built_up_area
        key = {"windows": "window_count", "doors": "main_doors", "bathrooms": "bathroom_count"}.get(slug)
        details = {key: count} if key else {}
        quantities[slug] = ServiceQuantity(
            category_id=cat["id"],
            slug=slug,
            measure_type="count",
            quantity=count,
            details=details,
        )
    return quantities


def partial_cost_estimate(
    request: AICostEstimateRequest,
    categories: list[dict],
) -> AICostEstimateResponse:
    """Estimate for specific services only — uses category market ranges from DB."""
    if not categories:
        return AICostEstimateResponse(
            total_estimate=0,
            breakdown={},
            confidence=0.5,
            notes="Select at least one service to get a partial work estimate.",
            methodology="No services selected.",
        )

    # Only use sqft fallback for area-based services — never 1500 for windows/doors
    has_area_service = any(get_measure(c["slug"])["type"] == "area" for c in categories)
    fallback_area = request.work_area or (request.built_up_area if has_area_service and request.built_up_area >= 200 else 0)
    if fallback_area <= 0 and has_area_service:
        fallback_area = CATEGORY_BASE_AREA

    quantities = _quantity_map(request, categories)
    quantities = _fill_quantities_from_request(request, categories, quantities)
    city_tier = "tier-1" if request.city.strip().lower() in TIER1_CITIES else "tier-2"

    breakdown: dict[str, float] = {}
    detail_lines: list[str] = []

    for cat in categories:
        slug = cat["slug"]
        cost_min = float(cat["estimated_cost_min"])
        cost_max = float(cat["estimated_cost_max"])
        mid = (cost_min + cost_max) / 2
        qty = quantities.get(slug)
        scaled, detail = _scale_with_measure(
            slug, mid, qty, fallback_area, cost_min=cost_min, cost_max=cost_max
        )
        breakdown[cat["name"]] = round(scaled, 2)
        detail_lines.append(f"{cat['name']}: ₹{cost_min:,.0f}–₹{cost_max:,.0f} → ₹{scaled:,.0f} ({detail})")

    total = sum(breakdown.values())
    methodology = (
        f"Partial project estimate ({city_tier} city). Each service uses BYOH market ranges "
        f"with your scope details (door counts, paint type, tile grade, kitchen layout, etc.). "
        f"Not a full home build."
    )

    notes = (
        f"Estimated ₹{total:,.0f} for {', '.join(breakdown.keys())} in {request.city}. "
    )
    if request.budget and request.budget > 0:
        if request.budget < total * 0.7:
            notes += f"Your budget of ₹{request.budget:,.0f} may be tight — consider phasing work or adjusting scope."
        elif request.budget >= total * 0.9:
            notes += f"Your budget of ₹{request.budget:,.0f} aligns well with this estimate."

    return AICostEstimateResponse(
        total_estimate=round(total, 2),
        breakdown=breakdown,
        confidence=0.78,
        notes=notes,
        methodology=methodology,
    )


def baseline_cost_estimate(request: AICostEstimateRequest) -> AICostEstimateResponse:
    """Full home build — rule-based ₹/sqft estimate."""
    rate = sqft_rate(request.city)
    structure = request.built_up_area * rate * 0.45
    labor = request.built_up_area * rate * 0.25
    materials = request.built_up_area * rate * 0.22
    finishing = request.built_up_area * rate * 0.08
    total = structure + labor + materials + finishing

    methodology = (
        f"Full home build estimate for {request.city}: ₹{rate:,.0f}/sqft × "
        f"{request.built_up_area:,.0f} sq ft built-up area, split across structure (45%), "
        f"labor (25%), materials (22%), and finishing (8%)."
    )

    notes = methodology
    if request.budget and request.budget > 0:
        if request.budget < total * 0.5:
            notes += (
                f" Your budget of ₹{request.budget:,.0f} is below typical cost — "
                f"consider increasing to at least ₹{total * 0.7:,.0f}."
            )

    return AICostEstimateResponse(
        total_estimate=round(total, 2),
        breakdown={
            "structure": round(structure, 2),
            "labor": round(labor, 2),
            "materials": round(materials, 2),
            "finishing": round(finishing, 2),
        },
        confidence=0.72,
        notes=notes,
        methodology=methodology,
    )


def compute_baseline(
    request: AICostEstimateRequest,
    category_rows: list[dict] | None = None,
) -> AICostEstimateResponse:
    if request.project_scope == "partial_work":
        return partial_cost_estimate(request, category_rows or [])
    return baseline_cost_estimate(request)


def _min_plausible_total(request: AICostEstimateRequest, category_rows: list[dict] | None = None) -> float:
    if request.project_scope == "partial_work" and category_rows:
        return sum(float(c["estimated_cost_min"]) * 0.25 for c in category_rows)
    return request.built_up_area * 900.0


def _try_scale_lakhs(values: list[float]) -> list[float]:
    if not values:
        return values
    if max(values) <= 500:
        return [v * 100_000 for v in values]
    if max(values) <= 5000:
        return [v * 10_000 for v in values]
    return values


def normalize_ai_cost_estimate(
    request: AICostEstimateRequest,
    data: dict,
    category_rows: list[dict] | None = None,
) -> AICostEstimateResponse:
    baseline = compute_baseline(request, category_rows)
    min_total = _min_plausible_total(request, category_rows)

    raw_breakdown = {str(k): float(v) for k, v in data.get("breakdown", {}).items()}
    breakdown_values = list(raw_breakdown.values())
    total = float(data.get("total_estimate", sum(breakdown_values) if breakdown_values else 0))

    scaled = _try_scale_lakhs(breakdown_values + [total])
    if breakdown_values:
        breakdown_values = scaled[: len(breakdown_values)]
        total = scaled[-1]
        raw_breakdown = dict(zip(raw_breakdown.keys(), breakdown_values, strict=False))

    if breakdown_values and abs(total - sum(breakdown_values)) > max(total * 0.05, 1):
        total = sum(breakdown_values)

    ai_notes = str(data.get("notes", "")).strip()
    confidence = min(1.0, max(0.0, float(data.get("confidence", 0.75))))

    if total < min_total:
        return AICostEstimateResponse(
            total_estimate=baseline.total_estimate,
            breakdown=baseline.breakdown,
            confidence=max(0.55, confidence * 0.7),
            notes=f"{baseline.notes} (AI output was unrealistic — using our calculator instead.)",
            methodology=baseline.methodology,
        )

    if request.project_scope == "full_build":
        if not (baseline.total_estimate * 0.4 <= total <= baseline.total_estimate * 2.5):
            return AICostEstimateResponse(
                total_estimate=baseline.total_estimate,
                breakdown=baseline.breakdown,
                confidence=0.68,
                notes=f"{baseline.notes} {ai_notes}".strip(),
                methodology=baseline.methodology,
            )

    return AICostEstimateResponse(
        total_estimate=round(total, 2),
        breakdown={k: round(v, 2) for k, v in raw_breakdown.items()},
        confidence=confidence,
        notes=ai_notes or baseline.notes,
        methodology=baseline.methodology,
    )


def fallback_cost_estimate(
    request: AICostEstimateRequest,
    category_rows: list[dict] | None = None,
) -> AICostEstimateResponse:
    response = compute_baseline(request, category_rows)
    response.notes += " Calculated by BYOH market-rate engine."
    return response


def fallback_recommendations(request: AIRecommendationRequest) -> AIRecommendationResponse:
    stage = request.construction_stage.lower().replace(" ", "_")
    recs = STAGE_RECOMMENDATIONS.get(stage, STAGE_RECOMMENDATIONS["planning"])
    scaled = []
    budget_factor = min(1.5, max(0.6, request.budget / 5000000))
    for item in recs:
        cost = round(item["estimated_cost"] * budget_factor, 2)
        scaled.append({**item, "estimated_cost": cost})

    return AIRecommendationResponse(
        recommendations=scaled,
        summary=(
            f"Based on your {request.construction_stage} stage and ₹{request.budget:,.0f} budget, "
            "prioritize structural work before finishes."
        ),
    )


def fallback_design(request: AIImageGenerationRequest) -> AIImageGenerationResponse:
    from app.services.ai_service import MOCK_IMAGES

    style = request.style.lower()
    image_url = MOCK_IMAGES.get(style, MOCK_IMAGES["modern"])
    room = request.room_type.replace("_", " ")

    return AIImageGenerationResponse(
        image_url=image_url,
        prompt_used=(
            f"A {style} {room} with clean lines, warm natural light, and quality finishes. "
            f"Vision: {request.prompt}."
        ),
        style=request.style,
    )


def fallback_photo_analyze(request: AIPhotoAnalyzeRequest) -> AIPhotoAnalyzeResponse:
    """Text-based hints when vision model is unavailable."""
    note = (request.note or "").lower()
    items: list[AIPhotoDetectedItem] = []

    slug_hints = [
        ("door", "doors", "count", 1, "Door"),
        ("window", "windows", "count", 1, "Window"),
        ("kitchen", "kitchen", "tier", "medium", "Kitchen"),
        ("bath", "bathrooms", "count", 1, "Bathroom"),
        ("tile", "flooring", "area", 400, "Tiled floor"),
        ("floor", "flooring", "area", 400, "Flooring"),
        ("paint", "painting", "area", 800, "Paint work"),
        ("wardrobe", "wardrobes", "tier", "medium", "Wardrobe"),
        ("ceiling", "false-ceiling", "area", 300, "Ceiling"),
    ]

    for keyword, slug, measure, qty, label in slug_hints:
        if keyword in note and (not request.category_slugs or slug in request.category_slugs):
            items.append(
                AIPhotoDetectedItem(
                    service_slug=slug,
                    label=label,
                    suggested_quantity=qty,
                    measure_type=measure,  # type: ignore[arg-type]
                    confidence=0.55,
                )
            )

    if request.category_slugs and not items:
        slug = request.category_slugs[0]
        cfg = get_measure(slug)
        default = default_quantity(slug)
        items.append(
            AIPhotoDetectedItem(
                service_slug=slug,
                label=cfg.get("label", slug),
                suggested_quantity=default,
                measure_type=cfg["type"],  # type: ignore[arg-type]
                confidence=0.5,
            )
        )

    summary = (
        "Add a short note about the photo (e.g. '2 bedroom doors') for better suggestions. "
        "For full photo AI, set OLLAMA_VISION_MODEL (e.g. moondream) on the server."
        if not note
        else "Suggestions based on your description — adjust quantities below."
    )

    return AIPhotoAnalyzeResponse(
        detected_items=items,
        summary=summary,
        used_vision=False,
        tip="Doors and windows are counted in units, not sq ft. Paint and tiles use area.",
    )
