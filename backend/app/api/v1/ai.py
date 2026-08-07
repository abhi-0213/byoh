from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.repositories.category_repository import CategoryRepository
from app.schemas.ai import (
    AICostEstimateRequest,
    AICostEstimateResponse,
    AIImageGenerationRequest,
    AIImageGenerationResponse,
    AIRecommendationRequest,
    AIRecommendationResponse,
    AIPhotoAnalyzeRequest,
    AIPhotoAnalyzeResponse,
)
from app.services.ai_service import (
    AICostEstimationService,
    AIImageGenerationService,
    AIRecommendationService,
)
from app.services.ollama_client import get_ollama_client
from app.services.photo_analysis import AIPhotoAnalysisService

router = APIRouter(prefix="/ai", tags=["ai"])


def _category_rows(db: Session, category_ids: list[int]) -> list[dict]:
    cats = CategoryRepository(db).get_by_ids(category_ids)
    return [
        {
            "id": c.id,
            "name": c.name,
            "slug": c.slug,
            "estimated_cost_min": c.estimated_cost_min,
            "estimated_cost_max": c.estimated_cost_max,
        }
        for c in cats
    ]


@router.get("/status")
def ai_status():
    client = get_ollama_client()
    return {
        "reachable": client.is_reachable(),
        "model": client.model,
        "model_loaded": client.is_model_loaded(),
        "timeout_seconds": client.timeout_seconds,
    }


@router.post("/estimate", response_model=AICostEstimateResponse)
def estimate_cost(
    data: AICostEstimateRequest,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    rows = _category_rows(db, data.category_ids) if data.category_ids else None
    return AICostEstimationService().estimate(data, rows)


@router.post("/generate-image", response_model=AIImageGenerationResponse)
def generate_image(
    data: AIImageGenerationRequest,
    _: User = Depends(get_current_user),
):
    return AIImageGenerationService().generate(data)


@router.post("/recommend", response_model=AIRecommendationResponse)
def get_recommendations(
    data: AIRecommendationRequest,
    _: User = Depends(get_current_user),
):
    return AIRecommendationService().recommend(data)


@router.post("/analyze-photo", response_model=AIPhotoAnalyzeResponse)
def analyze_photo(
    data: AIPhotoAnalyzeRequest,
    _: User = Depends(get_current_user),
):
    return AIPhotoAnalysisService().analyze(data)
