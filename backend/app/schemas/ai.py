from typing import Literal

from pydantic import BaseModel, Field


class ServiceQuantity(BaseModel):
    category_id: int
    slug: str = ""
    measure_type: Literal["area", "count", "tier", "none"] = "none"
    quantity: float | str = 1
    details: dict[str, str | float | bool | list[str]] = {}


class AICostEstimateRequest(BaseModel):
    plot_size: float
    built_up_area: float
    floors: int
    city: str
    budget: float | None = None
    project_scope: Literal["full_build", "partial_work"] = "full_build"
    category_ids: list[int] = []
    work_area: float | None = None
    service_quantities: list[ServiceQuantity] = []
    categories: list[str] = []


class AICostEstimateResponse(BaseModel):
    total_estimate: float
    breakdown: dict[str, float]
    confidence: float
    notes: str
    methodology: str = ""


class AIImageGenerationRequest(BaseModel):
    prompt: str
    style: str = "modern"
    room_type: str = "living_room"


class AIImageGenerationResponse(BaseModel):
    image_url: str
    prompt_used: str
    style: str


class AIRecommendationRequest(BaseModel):
    project_id: int
    budget: float
    construction_stage: str
    preferences: list[str] = []


class AIRecommendationResponse(BaseModel):
    recommendations: list[dict]
    summary: str


class AIPhotoAnalyzeRequest(BaseModel):
    image_base64: str = ""
    note: str = ""
    category_slugs: list[str] = []


class AIPhotoDetectedItem(BaseModel):
    service_slug: str
    label: str
    suggested_quantity: float | str
    measure_type: Literal["area", "count", "tier", "none"] = "count"
    confidence: float = 0.7


class AIPhotoAnalyzeResponse(BaseModel):
    detected_items: list[AIPhotoDetectedItem] = []
    summary: str
    used_vision: bool = False
    tip: str = ""
