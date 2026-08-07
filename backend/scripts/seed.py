#!/usr/bin/env python3
"""Run database seed script."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.db.base import Base
from app.db.migrations import run_runtime_migrations
from app.db.seed import run_seed
from app.db.seed_discovery import seed_discovery
from app.db.session import SessionLocal, engine
import app.models  # noqa: F401


def main():
    Base.metadata.create_all(bind=engine)
    run_runtime_migrations()
    db = SessionLocal()
    try:
        run_seed(db)
        seed_discovery(db)
    finally:
        db.close()


if __name__ == "__main__":
    main()
