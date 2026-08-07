"""How each service is measured for partial-work estimates."""

from typing import Literal

MeasureType = Literal["area", "count", "tier", "none"]

MEASURE: dict[str, dict] = {
    # Area-based (sq ft)
    "painting": {"type": "area", "label": "Area to paint", "unit": "sqft", "default": 800, "hint": "Tip: room floor area × 3.5 ≈ walls + ceiling"},
    "flooring": {"type": "area", "label": "Floor area", "unit": "sqft", "default": 400, "hint": "Total floor area where tiles/flooring is needed"},
    "false-ceiling": {"type": "area", "label": "Ceiling area", "unit": "sqft", "default": 300},
    "exterior-paint": {"type": "area", "label": "Exterior wall area", "unit": "sqft", "default": 600},
    "waterproofing": {"type": "area", "label": "Area to waterproof", "unit": "sqft", "default": 200, "hint": "Terrace, bathroom, or balcony area"},
    "brickwork-plastering": {"type": "area", "label": "Wall area", "unit": "sqft", "default": 1200},
    "anti-termite-treatment": {"type": "area", "label": "Plinth / floor area", "unit": "sqft", "default": 1500},
    "electrical": {"type": "area", "label": "Home / work area", "unit": "sqft", "default": 1200, "hint": "Built-up area helps scale wiring scope"},
    "plumbing": {"type": "area", "label": "Home / work area", "unit": "sqft", "default": 1200},
    "landscaping": {"type": "area", "label": "Garden area", "unit": "sqft", "default": 500},
    "cleaning": {"type": "area", "label": "Area to clean", "unit": "sqft", "default": 1500},
    # Count-based (units)
    "doors": {"type": "count", "label": "Number of doors", "unit": "doors", "default": 3, "hint": "Main door + bedroom + bathroom doors"},
    "windows": {"type": "count", "label": "Number of windows", "unit": "windows", "default": 4},
    "bathrooms": {"type": "count", "label": "Number of bathrooms", "unit": "bathrooms", "default": 2},
    "lighting": {"type": "count", "label": "Number of light points", "unit": "points", "default": 15},
    "cctv": {"type": "count", "label": "Number of cameras", "unit": "cameras", "default": 4},
    # Tier / package
    "kitchen": {"type": "tier", "label": "Kitchen size", "default": "medium", "hint": "Small ≈ straight line, Large ≈ L/U-shaped"},
    "wardrobes": {"type": "tier", "label": "Wardrobe scope", "default": "medium"},
    "compound-wall-gate": {"type": "tier", "label": "Compound scope", "default": "medium"},
    # Flat package — no quantity needed
    "architectural-design": {"type": "none", "label": "Full design package"},
    "structural-engineering": {"type": "none", "label": "Full structural package"},
    "building-approvals": {"type": "none", "label": "Per project"},
    "soil-testing": {"type": "none", "label": "Standard soil test"},
    "site-preparation": {"type": "none", "label": "Per site"},
    "foundation-rcc": {"type": "none", "label": "Quoted after drawings"},
    "borewell-water-tank": {"type": "none", "label": "Standard setup"},
    "septic-drainage": {"type": "none", "label": "Standard setup"},
    "quality-inspection": {"type": "none", "label": "Per inspection visit"},
    "solar": {"type": "none", "label": "System sized on site visit"},
    "home-automation": {"type": "tier", "label": "Automation level", "default": "medium"},
    "interior-design": {"type": "tier", "label": "Design scope", "default": "medium"},
    "railings-staircase": {"type": "count", "label": "Number of floors / flights", "unit": "flights", "default": 1},
}

TIER_MULTIPLIERS = {"small": 0.72, "medium": 1.0, "large": 1.38}
TYPICAL_COUNTS = {
    "doors": 8,
    "windows": 10,
    "bathrooms": 3,
    "lighting": 20,
    "cctv": 6,
    "railings-staircase": 2,
}


def get_measure(slug: str) -> dict:
    return MEASURE.get(slug, {"type": "none", "label": "Standard package"})


def default_quantity(slug: str) -> float | str:
    cfg = get_measure(slug)
    t = cfg["type"]
    if t == "tier":
        return cfg.get("default", "medium")
    if t == "count":
        return float(cfg.get("default", 1))
    if t == "area":
        return float(cfg.get("default", 800))
    return 1.0
