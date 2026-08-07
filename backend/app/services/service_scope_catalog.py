"""Price factors for service scope details — mirrors frontend service-scope-catalog."""

from app.services.service_measures import TIER_MULTIPLIERS, TYPICAL_COUNTS, get_measure

# option_id -> multiplier per field_id per slug
OPTION_FACTORS: dict[str, dict[str, dict[str, float]]] = {
    "painting": {
        "paint_type": {
            "economy_emulsion": 0.75,
            "premium_emulsion": 1.0,
            "luxury_emulsion": 1.28,
            "enamel": 1.15,
            "texture": 1.45,
            "putty_only": 0.55,
        },
        "finish": {"matte": 1.0, "satin": 1.05, "glossy": 1.1},
        "putty": {"none": 0.82, "partial": 0.92, "full": 1.0, "two_coat_putty": 1.18},
        "primer": {"no": 0.9, "yes": 1.0, "stain_block": 1.12},
        "top_coats": {"1": 0.65, "2": 1.0, "3": 1.22},
        "condition": {"good": 0.9, "average": 1.0, "poor": 1.35},
    },
    "doors": {
        "door_material": {
            "flush_teak_frame": 1.0,
            "solid_teak": 2.2,
            "wpc": 0.95,
            "upvc": 0.88,
            "membrane": 1.15,
        },
        "include_frame": {"yes": 1.0, "door_only": 0.72},
        "include_hardware": {"basic": 0.88, "standard": 1.0, "premium": 1.35},
    },
    "windows": {
        "window_type": {
            "upvc_sliding": 1.0,
            "upvc_casement": 1.12,
            "aluminium": 0.85,
            "wooden": 1.35,
        },
        "glass_type": {"clear_5mm": 1.0, "tinted": 1.15, "double_glazed": 1.45},
        "include_grills": {"no": 0.88, "yes": 1.0, "premium": 1.25},
        "include_mesh": {"none": 0.95, "mesh_some": 1.0, "mesh_all": 1.08},
    },
    "flooring": {
        "floor_material": {
            "ceramic": 0.78,
            "vitrified_600": 1.0,
            "vitrified_large": 1.18,
            "marble": 1.65,
            "wooden_laminate": 1.35,
            "spc_vinyl": 1.1,
        },
        "skirting": {"no": 0.92, "yes": 1.0, "premium": 1.1},
        "demolition": {"no": 1.0, "yes": 1.15},
    },
    "kitchen": {
        "kitchen_layout": {
            "straight": 0.72,
            "parallel": 0.88,
            "l_shape": 1.0,
            "u_shape": 1.28,
            "island": 1.55,
        },
        "kitchen_finish": {"laminate": 1.0, "acrylic": 1.35, "pu": 1.45, "veneer": 1.55},
        "kitchen_counter": {"granite": 1.0, "quartz": 1.4, "solid_surface": 1.55},
        "dado_tiles": {"none": 0.92, "2ft": 1.0, "full": 1.18},
    },
}


def _door_count(details: dict) -> float:
    return max(
        1.0,
        float(details.get("main_doors", 0))
        + float(details.get("bedroom_doors", 0))
        + float(details.get("bathroom_doors", 0))
        + float(details.get("other_doors", 0)),
    )


def derive_quantity_from_details(slug: str, details: dict) -> float:
    if slug == "doors":
        return _door_count(details)

    primary_keys = {
        "painting": "paint_area_sqft",
        "exterior-paint": "exterior_area_sqft",
        "flooring": "floor_area_sqft",
        "windows": "window_count",
        "kitchen": "kitchen_length_ft",
        "bathrooms": "bathroom_count",
        "wardrobes": "wardrobe_count",
        "false-ceiling": "ceiling_area_sqft",
        "electrical": "built_up_sqft",
        "waterproofing": "waterproof_area_sqft",
        "lighting": "light_points",
        "brickwork-plastering": "wall_area_sqft",
        "anti-termite-treatment": "treat_area_sqft",
        "landscaping": "garden_area_sqft",
        "cctv": "camera_count",
        "home-automation": "automation_rooms",
        "interior-design": "design_area_sqft",
        "railings-staircase": "staircase_count",
        "compound-wall-gate": "wall_running_ft",
        "borewell-water-tank": "borewell_depth_ft",
        "septic-drainage": "septic_users",
        "cleaning": "clean_area_sqft",
        "architectural-design": "floors_planned",
        "structural-engineering": "struct_built_up_sqft",
        "building-approvals": "approval_floors",
        "soil-testing": "bore_holes",
        "site-preparation": "site_area_sqyd",
        "foundation-rcc": "rcc_built_up_sqft",
        "quality-inspection": "inspection_visits",
        "solar": "system_size_kw",
    }

    key = primary_keys.get(slug)
    if key and key in details:
        return max(1.0, float(details[key]))

    return 1.0


def detail_price_factor(slug: str, details: dict) -> float:
    if not details:
        return 1.0

    factor = 1.0
    slug_rules = OPTION_FACTORS.get(slug, {})
    for field_id, options in slug_rules.items():
        val = details.get(field_id)
        if val is None:
            continue
        if isinstance(val, list):
            for item in val:
                factor *= options.get(str(item), 1.0)
        else:
            factor *= options.get(str(val), 1.0)

    # Generic pass for multiselect keys not in OPTION_FACTORS
    multiselect_boost = {
        "kitchen_appliances": 1.04,
        "landscape_scope": 1.06,
        "automation_features": 1.05,
        "design_scope": 1.08,
        "inspection_stages": 1.03,
        "site_tasks": 1.04,
        "arch_deliverables": 1.06,
        "surfaces": 1.03,
        "lighting_type": 1.04,
    }
    for key, boost in multiselect_boost.items():
        val = details.get(key)
        if isinstance(val, list) and len(val) > 1:
            factor *= boost ** (len(val) - 1)

    return max(0.4, min(2.5, factor))


def effective_measure_type(slug: str, details: dict) -> str:
    cfg = get_measure(slug)
    area_keys = ("sqft", "area", "built_up")
    if slug == "doors":
        return "count"
    q = derive_quantity_from_details(slug, details)
    primary = derive_quantity_from_details(slug, details)
    if slug in {"painting", "flooring", "exterior-paint", "false-ceiling", "waterproofing", "electrical", "plumbing", "landscaping", "cleaning", "brickwork-plastering", "anti-termite-treatment", "interior-design", "structural-engineering", "foundation-rcc"}:
        return "area"
    if cfg["type"] == "none" and details:
        if any(k in str(details.keys()) for k in area_keys):
            return "area"
    return cfg["type"] if cfg["type"] != "none" else "count"
