from fastapi import APIRouter

from app.api.v1 import ai, bookings, categories, companion, projects, reviews, users, vendor_discovery, vendors

api_router = APIRouter()
api_router.include_router(users.router)
api_router.include_router(projects.router)
api_router.include_router(categories.router)
api_router.include_router(vendor_discovery.router)
api_router.include_router(vendors.router)
api_router.include_router(bookings.router)
api_router.include_router(reviews.router)
api_router.include_router(ai.router)
api_router.include_router(companion.router)
