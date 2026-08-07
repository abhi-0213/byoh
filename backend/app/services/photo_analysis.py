"""Analyze uploaded photos to suggest service quantities."""

import logging

from app.core.config import get_settings
from app.schemas.ai import AIPhotoAnalyzeRequest, AIPhotoAnalyzeResponse, AIPhotoDetectedItem
from app.services.ai_fallback import fallback_photo_analyze
from app.services.ollama_client import get_ollama_client

logger = logging.getLogger(__name__)

VISION_SYSTEM = """You help Indian homeowners scope renovation work from photos.
Return JSON only:
{
  "detected_items": [
    {"service_slug": "doors", "label": "Wooden bedroom door", "suggested_quantity": 1, "measure_type": "count", "confidence": 0.85}
  ],
  "summary": "One sentence for the homeowner"
}
Valid service_slug values include: doors, windows, painting, flooring, kitchen, bathrooms, wardrobes, false-ceiling, electrical, plumbing, waterproofing.
Use measure_type: count for doors/windows, area for paint/floors (sqft estimate), tier for kitchen (small/medium/large), none if unclear.
Be conservative — if unsure, suggest count=1 or a small area estimate."""


class AIPhotoAnalysisService:
    def analyze(self, request: AIPhotoAnalyzeRequest) -> AIPhotoAnalyzeResponse:
        settings = get_settings()
        if not request.image_base64 and not request.note.strip():
            return AIPhotoAnalyzeResponse(
                detected_items=[],
                summary="Upload a photo or describe what you need.",
                used_vision=False,
                tip="Doors: count units. Paint/tiles: sq ft.",
            )

        client = get_ollama_client()

        if request.image_base64 and len(request.image_base64) > 100 and settings.OLLAMA_VISION_MODEL and client.is_reachable():
            try:
                slugs_hint = ", ".join(request.category_slugs) if request.category_slugs else "any relevant service"
                user_prompt = (
                    f"Selected services: {slugs_hint}. "
                    f"Homeowner note: {request.note or 'No note'}. "
                    "Identify what work is shown and suggest quantities."
                )
                raw = client.chat_with_image(user_prompt, VISION_SYSTEM, request.image_base64)
                data = client.parse_json(raw)
                items = [
                    AIPhotoDetectedItem(
                        service_slug=str(i.get("service_slug", "")),
                        label=str(i.get("label", "Detected item")),
                        suggested_quantity=i.get("suggested_quantity", 1),
                        measure_type=i.get("measure_type", "count"),
                        confidence=float(i.get("confidence", 0.7)),
                    )
                    for i in data.get("detected_items", [])
                    if i.get("service_slug")
                ]
                if items:
                    return AIPhotoAnalyzeResponse(
                        detected_items=items,
                        summary=str(data.get("summary", "We analyzed your photo.")),
                        used_vision=True,
                        tip="Review the suggested quantities below — adjust if needed.",
                    )
            except Exception as exc:
                logger.warning("Vision analysis failed, using fallback: %s", exc)

        return fallback_photo_analyze(request)
