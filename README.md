# BYOH — Build Your Own Home

> Help homeowners design, estimate, plan and complete their dream home by connecting them with AI and verified professionals.

BYOH is **not** a contractor marketplace or real estate platform. It's a construction planning platform where AI acts as the advisor and the marketplace executes the work.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15+, React 19, TypeScript, Tailwind CSS, shadcn/ui-style components, Framer Motion, React Hook Form, Zod, TanStack Query |
| Mobile | Expo 57 + React Native + TypeScript (iOS & Android) — see `/mobile` |
| Backend | Python, FastAPI, SQLAlchemy, PostgreSQL |
| Auth | Clerk |
| Storage | AWS S3 (configured, not yet integrated) |
| AI | Ollama (Qwen3 8B) for cost estimation, recommendations, and design analysis |
| Deployment | Docker, Docker Compose |

---

## Project Structure

```
byoh/
├── mobile/                   # Expo React Native app (iOS & Android)
├── frontend/                 # Next.js application
│   ├── app/                  # App Router pages
│   │   ├── (dashboard)/      # Protected dashboard routes
│   │   ├── categories/       # Public category pages
│   │   ├── vendors/          # Public vendor pages
│   │   └── sign-in/          # Clerk auth pages
│   ├── components/           # Shared UI components
│   │   ├── ui/               # Button, Card, Input, Badge, etc.
│   │   └── layout/           # Navbar, Footer, DashboardNav
│   ├── features/             # Feature modules (extensible)
│   ├── hooks/                # Custom React hooks
│   ├── lib/                  # Utilities and API client
│   ├── services/             # API service layer
│   └── types/                # TypeScript type definitions
│
├── backend/                  # FastAPI application
│   └── app/
│       ├── api/v1/           # REST API routes
│       ├── auth/             # Clerk JWT authentication
│       ├── core/             # Config, exceptions
│       ├── db/               # Database session, seed data
│       ├── models/           # SQLAlchemy ORM models
│       ├── repositories/     # Repository pattern (data access)
│       ├── schemas/          # Pydantic request/response schemas
│       └── services/         # Business logic layer
│
├── docker-compose.yml        # Full stack orchestration
└── README.md
```

### Mobile app

```bash
cd mobile && npm install && npm run ios   # or android / web
```

See [`mobile/README.md`](mobile/README.md) for screens (Wenestu companion, projects, vendors, forgetting checklist) that mirror the web app.
---

## Database Schema

| Table | Description |
|-------|-------------|
| `users` | Platform users (customer, vendor, admin) |
| `projects` | Home construction projects |
| `categories` | 19 construction categories |
| `project_categories` | Categories linked to projects |
| `vendors` | Vendor business profiles |
| `vendor_services` | Services offered by vendors |
| `bookings` | Customer → vendor booking requests |
| `reviews` | Vendor reviews and ratings |
| `portfolio_images` | Vendor portfolio gallery |
| `notifications` | User notifications |
| `admin_logs` | Admin action audit trail |

---

## Pages (MVP)

| Page | Route | Access |
|------|-------|--------|
| Landing Page | `/` | Public |
| Sign In / Sign Up | `/sign-in`, `/sign-up` | Public |
| Customer Dashboard | `/dashboard` | Authenticated |
| Create Project | `/projects/new` | Authenticated |
| Project Details | `/projects/[id]` | Authenticated |
| Categories | `/categories` | Public |
| Category Detail | `/categories/[slug]` | Public |
| Vendor Listing | `/vendors` | Public |
| Vendor Detail | `/vendors/[id]` | Public |
| Profile | `/profile` | Authenticated |
| Admin Dashboard | `/admin` | Admin |
| Vendor Dashboard | `/vendor-dashboard` | Vendor |

---

## API Endpoints

Base URL: `http://localhost:8000/api/v1`

| Resource | Methods | Description |
|----------|---------|-------------|
| `/users/me` | GET, PATCH | Current user profile |
| `/users` | GET | List users (admin) |
| `/projects` | GET, POST | List/create projects |
| `/projects/{id}` | GET, PATCH, DELETE | Project CRUD |
| `/projects/{id}/dashboard` | GET | Project dashboard data |
| `/categories` | GET, POST | List/create categories |
| `/categories/{id}` | GET, PATCH, DELETE | Category CRUD |
| `/vendors` | GET, POST | List/create vendors |
| `/vendors/{id}` | GET, PATCH | Vendor details/update |
| `/bookings` | GET, POST | List/create bookings |
| `/bookings/{id}` | GET, PATCH | Booking details/status |
| `/reviews/vendor/{id}` | GET | Vendor reviews |
| `/reviews` | POST | Create review |
| `/ai/estimate` | POST | AI cost estimation (Ollama / Qwen3 8B) |
| `/ai/generate-image` | POST | AI design analysis + reference image |
| `/ai/recommend` | POST | AI category recommendations (Ollama) |

---

## Setup — Local Development

### Prerequisites

- Node.js 20+
- Python 3.12+
- PostgreSQL 16+
- Clerk account (for authentication)
- [Ollama](https://ollama.com) with Qwen2.5 1.5B (`ollama pull qwen2.5:1.5b`)

### 1. Clone and configure

```bash
git clone <repo-url>
cd byoh

# Backend env
cp backend/.env.example backend/.env

# Frontend env
cp frontend/.env.example frontend/.env.local
```

Add your Clerk keys to `frontend/.env.local`:

```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
```

### 2. Backend

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate
# macOS/Linux
source venv/bin/activate

pip install -r requirements.txt

# Start PostgreSQL and update DATABASE_URL in .env
uvicorn app.main:app --reload --port 8000

# Seed categories and sample vendors (in another terminal)
python scripts/seed.py
```

API docs: http://localhost:8000/docs

### 4. Ollama (AI)

Ensure Ollama is running locally with Qwen2.5 1.5B:

```bash
ollama pull qwen2.5:1.5b
ollama serve   # usually starts automatically on install
```

Configure in `backend/.env` if needed:

```
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=qwen2.5:1.5b
```

If the backend runs in Docker but Ollama is on your host machine (Windows/Mac):

```
OLLAMA_BASE_URL=http://host.docker.internal:11434
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

App: http://localhost:3000

### Development Auth

In `DEBUG=true` mode, the backend accepts `Bearer dev-token` for API testing without Clerk.

---

## Setup — Docker

```bash
# From project root
docker compose up --build
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| API Docs | http://localhost:8000/docs |
| PostgreSQL | localhost:5432 |

Seed data runs automatically on backend startup.

---

## User Roles

| Role | Capabilities |
|------|-------------|
| **Customer** | Create projects, use AI, book vendors, track progress |
| **Vendor** | Receive leads, manage profile, respond to bookings |
| **Admin** | Approve vendors, manage categories, view analytics |

---

## Categories (19)

Flooring · Painting · Electrical · Plumbing · Kitchen · Wardrobes · Doors · Windows · False Ceiling · Lighting · Bathrooms · Solar · CCTV · Home Automation · Interior Design · Landscaping · Cleaning · Waterproofing · Exterior Paint

---

## Architecture Principles

- **Feature-based** frontend organization
- **Repository pattern** for data access
- **Service layer** for business logic
- **Dependency injection** via FastAPI Depends
- **Role-based access control** on all protected endpoints
- **Zod + Pydantic** validation on both sides
- **Ollama + Qwen3 8B** for AI cost estimation, recommendations, and design analysis

---

## Future Roadmap

- [ ] Dedicated image generation model (Stable Diffusion / Flux via Ollama)
- [ ] Streaming AI responses for real-time UX
- [ ] Razorpay payment integration
- [ ] WhatsApp notifications
- [ ] Google Maps integration for vendor locations
- [ ] AWS S3 for portfolio and document uploads
- [ ] Real-time project progress tracking
- [ ] Mobile app (React Native)
- [ ] Advanced admin analytics dashboard
- [ ] Vendor verification workflow
- [ ] Multi-language support (Hindi, regional languages)

---

## License

Proprietary — BYOH Platform © 2026
