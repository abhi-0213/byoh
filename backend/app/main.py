from contextlib import asynccontextmanager



from fastapi import FastAPI

from fastapi.middleware.cors import CORSMiddleware



from app.api.v1.router import api_router

from app.core.config import get_settings

from app.db.base import Base

from app.db.migrations import run_runtime_migrations

from app.db.session import SessionLocal, engine

import app.models  # noqa: F401



settings = get_settings()





@asynccontextmanager

async def lifespan(app: FastAPI):

    Base.metadata.create_all(bind=engine)

    run_runtime_migrations()

    from app.db.seed import seed_categories

    from app.db.seed_discovery import seed_discovery



    db = SessionLocal()

    try:

        seed_categories(db)

        seed_discovery(db)

    finally:

        db.close()

    if settings.OLLAMA_WARMUP_ON_STARTUP:

        from app.services.ollama_client import get_ollama_client



        get_ollama_client().warmup_async()

    yield





app = FastAPI(

    title=settings.APP_NAME,

    version=settings.APP_VERSION,

    lifespan=lifespan,

)



app.add_middleware(

    CORSMiddleware,

    allow_origins=settings.CORS_ORIGINS,

    allow_credentials=True,

    allow_methods=["*"],

    allow_headers=["*"],

)



app.include_router(api_router, prefix=settings.API_V1_PREFIX)





@app.get("/health")

def health_check():

    return {"status": "healthy", "app": settings.APP_NAME, "version": settings.APP_VERSION}

