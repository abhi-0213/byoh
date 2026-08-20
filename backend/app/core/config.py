from functools import lru_cache
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    APP_NAME: str = "BYOH API"
    APP_VERSION: str = "0.1.0"
    DEBUG: bool = False
    API_V1_PREFIX: str = "/api/v1"

    DATABASE_URL: str = "postgresql://byoh:byoh_secret@localhost:5432/byoh_db"

    CLERK_SECRET_KEY: str = ""
    CLERK_PUBLISHABLE_KEY: str = ""
    CLERK_JWKS_URL: str = ""

    AWS_ACCESS_KEY_ID: str = ""
    AWS_SECRET_ACCESS_KEY: str = ""
    AWS_S3_BUCKET: str = "byoh-uploads"
    AWS_REGION: str = "ap-south-1"

    OPENAI_API_KEY: str = ""

    OLLAMA_BASE_URL: str = "http://localhost:11434"
    OLLAMA_MODEL: str = "qwen2.5:1.5b"
    OLLAMA_VISION_MODEL: str = ""  # e.g. moondream, llava — optional photo analysis
    OLLAMA_TIMEOUT_SECONDS: int = 300
    OLLAMA_KEEP_ALIVE: str = "30m"
    OLLAMA_MAX_RETRIES: int = 2
    OLLAMA_WARMUP_ON_STARTUP: bool = True
    OLLAMA_FALLBACK_ON_ERROR: bool = True

    FRONTEND_URL: str = "http://localhost:3000"

    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://localhost:8081",
        "http://localhost:19006",
        "http://127.0.0.1:8081",
        "http://127.0.0.1:19006",
    ]


@lru_cache
def get_settings() -> Settings:
    return Settings()
