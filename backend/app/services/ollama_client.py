import json
import logging
import re
import threading
from typing import Any

import httpx

from app.core.config import get_settings
from app.core.exceptions import BYOHException

logger = logging.getLogger(__name__)


class OllamaClient:
    """HTTP client for local Ollama inference."""

    def __init__(self) -> None:
        settings = get_settings()
        self.base_url = settings.OLLAMA_BASE_URL.rstrip("/")
        self.model = settings.OLLAMA_MODEL
        self.timeout_seconds = settings.OLLAMA_TIMEOUT_SECONDS
        self.keep_alive = settings.OLLAMA_KEEP_ALIVE
        self.max_retries = settings.OLLAMA_MAX_RETRIES
        self._warmup_started = False

    def _http_timeout(self) -> httpx.Timeout:
        # Long read timeout: first request loads the model into RAM (can take several minutes on CPU).
        return httpx.Timeout(
            connect=15.0,
            read=float(self.timeout_seconds),
            write=30.0,
            pool=15.0,
        )

    def is_reachable(self) -> bool:
        try:
            with httpx.Client(timeout=httpx.Timeout(5.0)) as client:
                response = client.get(f"{self.base_url}/api/tags")
                return response.status_code == 200
        except httpx.HTTPError:
            return False

    def is_model_loaded(self) -> bool:
        try:
            with httpx.Client(timeout=httpx.Timeout(5.0)) as client:
                response = client.get(f"{self.base_url}/api/ps")
                if response.status_code != 200:
                    return False
                models = response.json().get("models", [])
                return any(m.get("name", "").startswith(self.model.split(":")[0]) for m in models)
        except httpx.HTTPError:
            return False

    def warmup(self) -> None:
        """Pre-load model into memory so the first user request is fast."""
        if not self.is_reachable():
            logger.warning("Ollama not reachable — skipping model warmup")
            return
        logger.info("Warming up Ollama model %s (may take 1–3 min on first run)...", self.model)
        try:
            with httpx.Client(timeout=self._http_timeout()) as client:
                client.post(
                    f"{self.base_url}/api/chat",
                    json={
                        "model": self.model,
                        "messages": [{"role": "user", "content": "Reply with OK only. /no_think"}],
                        "stream": False,
                        "keep_alive": self.keep_alive,
                        "options": {"num_predict": 8, "temperature": 0},
                    },
                )
            logger.info("Ollama model %s is ready", self.model)
        except httpx.HTTPError as exc:
            logger.warning("Ollama warmup failed: %s", exc)

    def warmup_async(self) -> None:
        if self._warmup_started:
            return
        self._warmup_started = True
        thread = threading.Thread(target=self.warmup, name="ollama-warmup", daemon=True)
        thread.start()

    def chat(
        self,
        user_prompt: str,
        system_prompt: str,
        *,
        json_mode: bool = True,
    ) -> str:
        if "qwen3" in self.model.lower():
            user_prompt = f"{user_prompt}\n/no_think"

        payload: dict[str, Any] = {
            "model": self.model,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            "stream": False,
            "keep_alive": self.keep_alive,
            "options": {
                "temperature": 0.3,
                "num_predict": 1024,
            },
        }
        if json_mode:
            payload["format"] = "json"

        last_error: Exception | None = None
        for attempt in range(1, self.max_retries + 1):
            try:
                with httpx.Client(timeout=self._http_timeout()) as client:
                    response = client.post(f"{self.base_url}/api/chat", json=payload)
                    response.raise_for_status()
                    data = response.json()
                message = data.get("message", {})
                content = message.get("content", "").strip()
                if not content:
                    raise BYOHException("Ollama returned an empty response.", status_code=502)
                return content
            except httpx.ConnectError as e:
                raise BYOHException(
                    "Ollama is not reachable. Start Ollama and ensure the model is pulled.",
                    status_code=503,
                ) from e
            except httpx.HTTPStatusError as e:
                detail = e.response.text
                if e.response.status_code == 404 and "model" in detail.lower():
                    raise BYOHException(
                        f"Model '{self.model}' not found. Run: ollama pull {self.model}",
                        status_code=503,
                    ) from e
                raise BYOHException(f"Ollama request failed: {detail}", status_code=502) from e
            except httpx.TimeoutException as e:
                last_error = e
                if attempt < self.max_retries:
                    logger.warning(
                        "Ollama timeout (attempt %s/%s) — model may still be loading",
                        attempt,
                        self.max_retries,
                    )
                    continue
                raise BYOHException(
                    f"Ollama request timed out. Run `ollama run {self.model}` in a terminal to preload the model, then retry.",
                    status_code=504,
                ) from e

        if last_error:
            raise BYOHException(
                f"Ollama request timed out. Run `ollama run {self.model}` in a terminal to preload the model, then retry.",
                status_code=504,
            ) from last_error
        raise BYOHException("Ollama request failed.", status_code=502)

    def chat_with_image(
        self,
        user_prompt: str,
        system_prompt: str,
        image_base64: str,
        *,
        model: str | None = None,
        json_mode: bool = True,
    ) -> str:
        vision_model = model or get_settings().OLLAMA_VISION_MODEL
        if not vision_model:
            raise BYOHException("Vision model not configured.", status_code=503)

        payload: dict[str, Any] = {
            "model": vision_model,
            "messages": [
                {"role": "system", "content": system_prompt},
                {
                    "role": "user",
                    "content": user_prompt,
                    "images": [image_base64.split(",")[-1] if "," in image_base64 else image_base64],
                },
            ],
            "stream": False,
            "keep_alive": self.keep_alive,
            "options": {"temperature": 0.2, "num_predict": 512},
        }
        if json_mode:
            payload["format"] = "json"

        try:
            with httpx.Client(timeout=self._http_timeout()) as client:
                response = client.post(f"{self.base_url}/api/chat", json=payload)
                response.raise_for_status()
                content = response.json().get("message", {}).get("content", "").strip()
                if not content:
                    raise BYOHException("Vision model returned empty response.", status_code=502)
                return content
        except httpx.HTTPError as exc:
            raise BYOHException(f"Vision analysis failed: {exc}", status_code=502) from exc

    @staticmethod
    def parse_json(content: str) -> dict[str, Any]:
        """Extract JSON object from model output."""
        content = content.strip()

        try:
            return json.loads(content)
        except json.JSONDecodeError:
            pass

        fenced = re.search(r"```(?:json)?\s*([\s\S]*?)```", content)
        if fenced:
            try:
                return json.loads(fenced.group(1).strip())
            except json.JSONDecodeError:
                pass

        object_match = re.search(r"\{[\s\S]*\}", content)
        if object_match:
            try:
                return json.loads(object_match.group(0))
            except json.JSONDecodeError:
                pass

        raise BYOHException("Could not parse AI response as JSON.", status_code=502)


def get_ollama_client() -> OllamaClient:
    return OllamaClient()
