# BYOH — Agent Guide

Monorepo for BYOH ("Build Your Own Home"), a construction-planning platform. See `README.md` for the product overview, DB schema, API list, and standard setup commands.

- `backend/` — FastAPI + SQLAlchemy API (shared by all clients). Python 3.12.
- `mobile/` — **Primary product**: Expo SDK 54 universal client (iOS + Android + Web). Run the web build for dev.
- `frontend/` — Legacy Next.js dashboard, being superseded by Expo web. Optional.

## Cursor Cloud specific instructions

The startup/update script provisions dependencies only (backend `venv` + `pip install`, and `npm install` in `mobile`). Everything below is about starting services and non-obvious gotchas; it is not covered by the update script.

### Services (dev)

| Service | Start command | Port | Notes |
|---------|---------------|------|-------|
| PostgreSQL 16 | `sudo pg_ctlcluster 16 main start` | 5432 | Installed at the system level; the process is NOT auto-started on a fresh VM boot, so start it before the backend. DB `byoh_db` / role `byoh` / password `byoh_secret` already exist. |
| Backend (FastAPI) | `backend/venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000` | 8000 | Auto-creates tables, runs runtime migrations, and seeds categories + vendors on startup. Docs at `/docs`, health at `/health`. |
| Mobile (Expo web) | `npm run web --prefix mobile` | 8081 | Primary UI. Metro bundles on first load (~10s). |

Run long-lived services in `tmux` (see the shell tool's tmux guidance) so they survive across tool calls.

### Non-obvious gotchas

- **Env files are gitignored and must exist locally** (`backend/.env`, `mobile/.env`). They persist in the VM snapshot but the update script does NOT recreate them. If `backend/.env` is missing, recreate it from `backend/.env.example` with: `DEBUG=true`, `DATABASE_URL=postgresql://byoh:byoh_secret@localhost:5432/byoh_db` (use `localhost`, not the compose hostname `postgres`), and `OLLAMA_WARMUP_ON_STARTUP=false`. `mobile/.env` needs `EXPO_PUBLIC_API_URL=http://localhost:8000/api/v1` (this is also the default if the file is absent).
- **`DEBUG=true` enables dev auth**: the backend accepts `Authorization: Bearer dev-token`, so no Clerk account is needed to exercise the API or the mobile app end to end.
- **Ollama is optional**: AI endpoints (`/api/v1/ai/*`, companion) fall back to demo data when Ollama is unreachable (`OLLAMA_FALLBACK_ON_ERROR=true`). Keep `OLLAMA_WARMUP_ON_STARTUP=false` in this env since Ollama is not installed, otherwise startup logs a warmup error (non-fatal).
- **Backend can fall back to SQLite** if `DATABASE_URL` starts with `sqlite` (see `app/db/session.py`), but Postgres is the configured dev default here.
- **`docker compose up` is not usable** — Docker is not installed. Run Postgres natively (above) instead of the compose file.

### Lint / test / build

- Mobile typecheck: `npm run typecheck --prefix mobile` (`tsc --noEmit`).
- Backend: no test suite or lint tooling is configured. A quick sanity check is `backend/venv/bin/python -m compileall app scripts`.
- Frontend (legacy, optional): `npm run lint` / `npm run dev` in `frontend/`; requires Clerk keys (`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`) for full auth and has no committed `.env.example`.
