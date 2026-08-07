# BYOH Nearby Vendors — Platform Architecture

Production-ready vendor discovery for India's home construction market.

## 1. Feature List

| Area | Features |
|------|----------|
| Location | GPS auto-detect, city/area/PIN fallback, persisted preference, auto-refresh on change |
| Discovery | Category-scoped nearby search, haversine distance, 7 sort modes, 10+ filters |
| Vendor card | Cover, photos, distance, Google + BYOH ratings, smart score, open/closed, price tier, actions |
| Product view | AI recommended products → vendors selling them with distance |
| Profile | Overview, photos, products, projects, certifications, FAQ, smart score breakdown |
| Map | OSM embed + Google Maps deep links, marker preview panel |
| Search | Name, brand, material, area, city, PIN (voice search = future) |
| Admin | Approve/reject, feature, analytics (extend via `/vendors` PATCH + admin UI) |
| Data | External (Google Places API ready), BYOH (seed/verified), user-generated (reviews, favorites) |

## 2. UX Flow

```
Open BYOH → Request GPS
  ├─ Granted → Resolve lat/lng → Load nearby vendors (best match)
  └─ Denied → City / Area / PIN modal → City center fallback

Tap Category (e.g. Doors)
  → /vendors/category/doors
  → AI recommended products
  → Vendors per product with distance
  → All nearby door vendors grid

Tap vendor → Full profile → WhatsApp / Call / Directions / Quote / Save
Toggle Map ↔ List, apply filters, infinite scroll
```

## 3. Database Schema

**Core:** `vendors` (extended with GPS, ratings, smart score, services flags)

**Discovery tables:**
- `brands`, `products`, `vendor_products`
- `vendor_images`, `vendor_completed_projects`, `vendor_certifications`
- `vendor_favorites`, `user_location_preferences`, `vendor_recent_searches`

**Data source field:** `data_source` = `google` | `byoh` | `vendor_registered` | `import`

## 4. API Design (`/api/v1/discovery`)

| Method | Path | Auth |
|--------|------|------|
| GET | `/vendors/nearby` | Optional |
| GET | `/categories/{slug}` | Optional |
| GET | `/vendors/{id}/profile` | Optional |
| POST | `/vendors/{id}/favorite` | Required |
| GET/PUT | `/location` | Required |
| GET | `/search?q=` | Optional |

## 5. Backend Architecture

```
vendor_discovery.py (router)
  → VendorDiscoveryService
      → haversine_km, compute_smart_score, is_vendor_open
      → nearby_vendors (filter/sort/paginate in-memory; upgrade to PostGIS at scale)
      → category_discovery (products + vendor offers)
      → vendor_profile
```

**Seed:** `seed_discovery.py` — 10 Hyderabad vendors with GPS, products, images.

**Migration:** `_ensure_vendor_discovery_columns()` in `main.py` lifespan.

## 6. Frontend Components

```
hooks/use-user-location.ts
types/vendor-discovery.ts
services/vendorDiscoveryService
features/vendors/
  vendor-card.tsx
  discovery-filters.tsx
  discovery-map.tsx
  location-picker.tsx
app/(dashboard)/vendors/discover/page.tsx
app/(dashboard)/vendors/category/[slug]/page.tsx
app/vendors/[id]/page.tsx (enhanced profile)
```

## 7. Tech Stack

| Layer | Choice |
|-------|--------|
| Backend | FastAPI, SQLAlchemy, PostgreSQL |
| Frontend | Next.js 15, React Query, Tailwind |
| Maps | OpenStreetMap embed + Google Maps links (Places API for sync — future) |
| Auth | Clerk + optional public reads |
| Cache | React Query `staleTime: 60s`, pagination |

## 8. Security

- Public read for discovery; writes require auth
- No blind scraping — Google data via official Places API only
- Admin actions gated by role (extend `require_admin`)
- PII: phone/WhatsApp only on vendor profile, not in list exports

## 9. Performance

- Paginated API (20/page), infinite scroll
- Skeleton loaders, lazy map iframe
- Target: <2s nearby load with seed data
- **Scale path:** PostGIS `ST_DWithin`, Redis geo cache, CDN for images

## 10. Scalability Plan

1. **Phase 1 (now):** In-memory filter after indexed city/category query
2. **Phase 2:** PostGIS spatial index on `(latitude, longitude)`
3. **Phase 3:** Elasticsearch for full-text + geo
4. **Phase 4:** Vendor self-registration portal + Google Business sync job

## 11. Future Roadmap

AR view, visual search, AI chat, nearby deals, construction packages, inventory, drone-verified stores, live vendor status.

## 12. Folder Structure

```
backend/app/
  models/vendor_discovery.py
  schemas/vendor_discovery.py
  services/vendor_discovery_service.py
  api/v1/vendor_discovery.py
  db/seed_discovery.py

frontend/
  types/vendor-discovery.ts
  hooks/use-user-location.ts
  features/vendors/*
  app/(dashboard)/vendors/discover/
  app/(dashboard)/vendors/category/[slug]/
```

## 13. Legal Data Sources

| Source | Use |
|--------|-----|
| Google Places API | Business name, address, rating (per ToS) |
| Vendor self-registration | BYOH verified onboarding |
| Admin import | CSV/API with vendor consent |
| User reviews | BYOH verified purchase / homeowner |

Never store Google review text if ToS prohibits — display aggregate rating + count only.

---

**Run:** `docker compose restart backend frontend` after pull.  
**Try:** Categories → Doors → Find Nearby Vendors, or nav → Nearby Vendors.
