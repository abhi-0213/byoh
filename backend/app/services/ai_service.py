from app.core.config import get_settings
from app.core.exceptions import BYOHException
from app.schemas.ai import (
    AICostEstimateRequest,
    AICostEstimateResponse,
    AIImageGenerationRequest,
    AIImageGenerationResponse,
    AIRecommendationRequest,
    AIRecommendationResponse,
)
from app.services.ai_fallback import (
    compute_baseline,
    fallback_cost_estimate,
    fallback_design,
    fallback_recommendations,
    normalize_ai_cost_estimate,
)
from app.services.ollama_client import OllamaClient, get_ollama_client

COST_SYSTEM_PROMPT = """You are BYOH's AI construction cost advisor for Indian home building projects.
Return ONLY valid JSON with this exact structure:
{
  "total_estimate": <number>,
  "breakdown": { "structure": <number>, "labor": <number>, "materials": <number>, "finishing": <number> },
  "confidence": <float 0-1>,
  "notes": "<2-3 sentences of practical advice>"
}
CRITICAL: All amounts must be FULL INR RUPEES as integers, NOT lakhs or crores.
Example for 1500 sqft Hyderabad: total_estimate should be 3300000 (meaning ₹33 lakhs), NOT 33 or 3.3.
Hyderabad/Mumbai/Bangalore tier-1 cities: roughly ₹1800-2500 per sqft built-up area in 2025-2026."""

RECOMMEND_SYSTEM_PROMPT = """You are BYOH's AI home construction advisor for Indian homeowners.
Return ONLY valid JSON with this exact structure:
{
  "recommendations": [
    {
      "category": "<category name>",
      "priority": "high" | "medium" | "low",
      "reason": "<why this matters now>",
      "estimated_cost": <number in INR>
    }
  ],
  "summary": "<2-3 sentence overview tailored to the project>"
}
Recommend 3-6 categories based on construction stage, budget, and preferences.
Prioritize logically (e.g. MEP before finishing). All costs must be numbers."""

DESIGN_SYSTEM_PROMPT = """You are BYOH's AI interior design advisor for Indian homes.
Return ONLY valid JSON with this exact structure:
{
  "design_description": "<detailed 3-5 sentence visual description of the space>",
  "key_elements": ["<element1>", "<element2>", ...],
  "materials": ["<material1>", "<material2>", ...],
  "estimated_budget_range": "<e.g. ₹2-4 Lakhs>",
  "tips": "<1-2 practical tips for the homeowner>"
}
Focus on Indian home context, climate, and local materials where relevant."""

MOCK_IMAGES = {
    "modern": "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800",
    "traditional": "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800",
    "minimalist": "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800",
}


class AICostEstimationService:
    """AI cost estimation powered by Ollama + market-rate calculators."""

    def __init__(self, ollama: OllamaClient | None = None) -> None:
        self.ollama = ollama or get_ollama_client()
        self.settings = get_settings()

    def estimate(
        self,
        request: AICostEstimateRequest,
        category_rows: list[dict] | None = None,
    ) -> AICostEstimateResponse:
        # Partial work: always use transparent category-based calculator
        if request.project_scope == "partial_work":
            return compute_baseline(request, category_rows)

        try:
            return self._estimate_live(request, category_rows)
        except BYOHException:
            if self.settings.OLLAMA_FALLBACK_ON_ERROR:
                return fallback_cost_estimate(request, category_rows)
            raise

    def _estimate_live(
        self,
        request: AICostEstimateRequest,
        category_rows: list[dict] | None = None,
    ) -> AICostEstimateResponse:
        categories_text = ", ".join(request.categories) if request.categories else "general construction"
        budget_line = f"- Homeowner budget: ₹{request.budget:,.0f}\n" if request.budget else ""
        user_prompt = f"""Estimate FULL HOME construction cost for this Indian home project:
- City: {request.city}
- Plot size: {request.plot_size} sq ft
- Built-up area: {request.built_up_area} sq ft
- Floors: {request.floors}
{budget_line}- Services of interest: {categories_text}

Return total_estimate and breakdown in FULL INR rupees (e.g. 3300000 not 33)."""

        content = self.ollama.chat(user_prompt, COST_SYSTEM_PROMPT)
        data = self.ollama.parse_json(content)

        return normalize_ai_cost_estimate(request, data, category_rows)


class AIRecommendationService:
    """AI category recommendations powered by Ollama."""

    def __init__(self, ollama: OllamaClient | None = None) -> None:
        self.ollama = ollama or get_ollama_client()
        self.settings = get_settings()

    def recommend(self, request: AIRecommendationRequest) -> AIRecommendationResponse:
        try:
            return self._recommend_live(request)
        except BYOHException:
            if self.settings.OLLAMA_FALLBACK_ON_ERROR:
                return fallback_recommendations(request)
            raise

    def _recommend_live(self, request: AIRecommendationRequest) -> AIRecommendationResponse:
        preferences_text = ", ".join(request.preferences) if request.preferences else "none specified"
        user_prompt = f"""Recommend construction categories for this project:
- Project ID: {request.project_id}
- Budget: ₹{request.budget:,.0f}
- Construction stage: {request.construction_stage}
- Homeowner preferences: {preferences_text}

Suggest what work to prioritize next with estimated costs from the budget."""

        content = self.ollama.chat(user_prompt, RECOMMEND_SYSTEM_PROMPT)
        data = self.ollama.parse_json(content)

        recommendations = []
        for item in data.get("recommendations", []):
            recommendations.append(
                {
                    "category": str(item.get("category", "General")),
                    "priority": str(item.get("priority", "medium")),
                    "reason": str(item.get("reason", "")),
                    "estimated_cost": float(item.get("estimated_cost", 0)),
                }
            )

        return AIRecommendationResponse(
            recommendations=recommendations,
            summary=str(data.get("summary", "AI recommendations for your project.")),
        )


class AIImageGenerationService:
    """Design analysis via Ollama. Returns stock image + AI-generated design brief."""

    def __init__(self, ollama: OllamaClient | None = None) -> None:
        self.ollama = ollama or get_ollama_client()
        self.settings = get_settings()

    def generate(self, request: AIImageGenerationRequest) -> AIImageGenerationResponse:
        try:
            return self._generate_live(request)
        except BYOHException:
            if self.settings.OLLAMA_FALLBACK_ON_ERROR:
                return fallback_design(request)
            raise

    def _generate_live(self, request: AIImageGenerationRequest) -> AIImageGenerationResponse:
        user_prompt = f"""Create an interior design concept for:
- Room: {request.room_type.replace("_", " ")}
- Style: {request.style}
- Homeowner vision: {request.prompt}

Describe the design in detail for visualization."""

        content = self.ollama.chat(user_prompt, DESIGN_SYSTEM_PROMPT)
        data = self.ollama.parse_json(content)

        design_description = str(data.get("design_description", request.prompt))
        key_elements = data.get("key_elements", [])
        materials = data.get("materials", [])
        budget_range = data.get("estimated_budget_range", "")
        tips = data.get("tips", "")

        prompt_used = design_description
        if key_elements:
            prompt_used += f"\n\nKey elements: {', '.join(key_elements)}"
        if materials:
            prompt_used += f"\nMaterials: {', '.join(materials)}"
        if budget_range:
            prompt_used += f"\nBudget: {budget_range}"
        if tips:
            prompt_used += f"\nTip: {tips}"

        image_url = MOCK_IMAGES.get(request.style, MOCK_IMAGES["modern"])

        return AIImageGenerationResponse(
            image_url=image_url,
            prompt_used=prompt_used,
            style=request.style,
        )
