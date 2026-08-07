from typing import Optional

from fastapi import APIRouter, Depends, Header, Query
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user, verify_clerk_token
from app.db.session import get_db
from app.models.user import User
from app.repositories.user_repository import UserRepository
from app.schemas.vendor_discovery import (
    CategoryDiscoveryResponse,
    FavoriteResponse,
    LocationPreferenceResponse,
    LocationPreferenceUpdate,
    NearbyVendorsResponse,
    VendorProfileResponse,
    VendorSearchResponse,
)
from app.services.vendor_discovery_service import VendorDiscoveryService

router = APIRouter(prefix="/discovery", tags=["vendor-discovery"])


async def optional_current_user(
    authorization: Optional[str] = Header(None),
    db: Session = Depends(get_db),
) -> Optional[User]:
    if not authorization or not authorization.startswith("Bearer "):
        return None
    try:
        payload = await verify_clerk_token(authorization)
        clerk_id = payload.get("sub")
        if not clerk_id:
            return None
        repo = UserRepository(db)
        user = repo.get_by_clerk_id(clerk_id)
        if user:
            return user
        email = payload.get("email") or f"{clerk_id}@clerk.local"
        user = User(clerk_id=clerk_id, email=email)
        db.add(user)
        db.commit()
        db.refresh(user)
        return user
    except Exception:
        return None


@router.get("/vendors/nearby", response_model=NearbyVendorsResponse)
def nearby_vendors(
    lat: Optional[float] = None,
    lng: Optional[float] = None,
    city: Optional[str] = None,
    area: Optional[str] = None,
    pin_code: Optional[str] = None,
    category_slug: Optional[str] = None,
    max_distance_km: float = Query(50, ge=1, le=200),
    verified_only: bool = False,
    open_now: bool = False,
    installation: bool = False,
    delivery: bool = False,
    price_category: Optional[str] = None,
    brand: Optional[str] = None,
    availability: Optional[str] = None,
    sort: str = Query("best_match"),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=50),
    q: Optional[str] = None,
    user: Optional[User] = Depends(optional_current_user),
    db: Session = Depends(get_db),
):
    return VendorDiscoveryService(db).nearby_vendors(
        user,
        lat=lat,
        lng=lng,
        city=city,
        area=area,
        pin_code=pin_code,
        category_slug=category_slug,
        max_distance_km=max_distance_km,
        verified_only=verified_only,
        open_now=open_now,
        installation=installation,
        delivery=delivery,
        price_category=price_category,
        brand=brand,
        availability=availability,
        sort=sort,
        page=page,
        page_size=page_size,
        q=q,
    )


@router.get("/categories/{slug}", response_model=CategoryDiscoveryResponse)
def category_discovery(
    slug: str,
    lat: Optional[float] = None,
    lng: Optional[float] = None,
    city: Optional[str] = None,
    project_id: Optional[int] = None,
    user: Optional[User] = Depends(optional_current_user),
    db: Session = Depends(get_db),
):
    return VendorDiscoveryService(db).category_discovery(
        user, slug, lat=lat, lng=lng, city=city, project_id=project_id
    )


@router.get("/vendors/{vendor_id}/profile", response_model=VendorProfileResponse)
def vendor_profile(
    vendor_id: int,
    lat: Optional[float] = None,
    lng: Optional[float] = None,
    user: Optional[User] = Depends(optional_current_user),
    db: Session = Depends(get_db),
):
    return VendorDiscoveryService(db).vendor_profile(vendor_id, user, lat=lat, lng=lng)


@router.post("/vendors/{vendor_id}/favorite", response_model=FavoriteResponse)
def toggle_favorite(
    vendor_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    favorited = VendorDiscoveryService(db).toggle_favorite(current_user, vendor_id)
    return FavoriteResponse(vendor_id=vendor_id, favorited=favorited)


@router.get("/location", response_model=LocationPreferenceResponse)
def get_location(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    svc = VendorDiscoveryService(db)
    return svc.resolve_location(current_user, None, None, None, None, None)


@router.put("/location", response_model=LocationPreferenceResponse)
def update_location(
    data: LocationPreferenceUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return VendorDiscoveryService(db).update_location(current_user, data)


@router.get("/search", response_model=VendorSearchResponse)
def search_discovery(
    q: str = Query(..., min_length=1),
    lat: Optional[float] = None,
    lng: Optional[float] = None,
    city: Optional[str] = None,
    user: Optional[User] = Depends(optional_current_user),
    db: Session = Depends(get_db),
):
    svc = VendorDiscoveryService(db)
    vendors = svc.nearby_vendors(user, lat=lat, lng=lng, city=city, q=q, page_size=20)
    return VendorSearchResponse(vendors=vendors.items, products=[], query=q)
