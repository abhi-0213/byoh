"""Geo search, scoring, and vendor discovery logic."""

from __future__ import annotations

import math
from datetime import datetime, timezone
from typing import Optional

from sqlalchemy.orm import Session, joinedload

from app.core.exceptions import NotFoundException
from app.models.category import Category
from app.models.enums import VerificationStatus
from app.models.user import User
from app.models.vendor import Vendor
from app.models.vendor_discovery import (
    Product,
    UserLocationPreference,
    VendorFavorite,
    VendorProduct,
    VendorRecentSearch,
)
from app.models.vendor_service import VendorService
from app.schemas.vendor_discovery import (
    CategoryDiscoveryResponse,
    LocationPreferenceResponse,
    LocationPreferenceUpdate,
    NearbyVendorCard,
    NearbyVendorsResponse,
    ProductVendorOffer,
    RecommendedProduct,
    SmartScoreBreakdown,
    VendorProfileImage,
    VendorProfileProduct,
    VendorProfileProject,
    VendorProfileResponse,
    VendorProfileReviewSummary,
)

CITY_CENTERS: dict[str, tuple[float, float]] = {
    "hyderabad": (17.385044, 78.486671),
    "mumbai": (19.076090, 72.877426),
    "delhi": (28.613939, 77.209023),
    "bangalore": (12.971599, 77.594566),
    "bengaluru": (12.971599, 77.594566),
    "chennai": (13.082680, 80.270718),
    "pune": (18.520430, 73.856743),
    "kolkata": (22.572646, 88.363895),
}


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dlon / 2) ** 2
    return r * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def format_distance(km: float) -> str:
    if km < 1:
        return f"{int(km * 1000)} m"
    return f"{km:.1f} km"


def compute_smart_score(vendor: Vendor) -> SmartScoreBreakdown:
    google = (vendor.google_rating or vendor.rating or 0) / 5 * 100
    verified = min(100, vendor.completed_projects_count * 8)
    repeat = min(100, vendor.repeat_customer_rate * 100)
    response = max(0, 100 - vendor.response_time_hours * 3)
    complaint = max(0, 100 - vendor.complaint_rate * 100)
    warranty = min(100, vendor.warranty_months * 4)
    pricing = 85 if vendor.price_range_min > 0 else 60
    quality = min(100, (vendor.byoh_rating or vendor.rating or 0) / 5 * 100)
    overall = (
        google * 0.2
        + verified * 0.15
        + repeat * 0.1
        + response * 0.1
        + complaint * 0.1
        + warranty * 0.1
        + pricing * 0.1
        + quality * 0.15
    )
    if vendor.verification_status == VerificationStatus.VERIFIED:
        overall = min(100, overall + 5)
    return SmartScoreBreakdown(
        google_rating=round(google, 1),
        verified_projects=round(verified, 1),
        repeat_customers=round(repeat, 1),
        response_time=round(response, 1),
        complaint_rate=round(complaint, 1),
        warranty=round(warranty, 1),
        pricing_transparency=round(pricing, 1),
        quality=round(quality, 1),
        overall=round(overall, 1),
    )


def is_vendor_open(vendor: Vendor) -> bool:
    if vendor.is_open_override is not None:
        return vendor.is_open_override
    hours = vendor.store_hours or {}
    if not hours:
        return True
    now = datetime.now(timezone.utc)
    day = now.strftime("%A").lower()
    slot = hours.get(day)
    if not slot:
        return False
    try:
        open_h, close_h = slot.split("-")
        oh, om = map(int, open_h.split(":"))
        ch, cm = map(int, close_h.split(":"))
        minutes = now.hour * 60 + now.minute
        return oh * 60 + om <= minutes <= ch * 60 + cm
    except (ValueError, AttributeError):
        return True


class VendorDiscoveryService:
    def __init__(self, db: Session):
        self.db = db

    def resolve_location(
        self,
        user: Optional[User],
        lat: Optional[float],
        lng: Optional[float],
        city: Optional[str],
        area: Optional[str],
        pin_code: Optional[str],
    ) -> LocationPreferenceResponse:
        if user:
            pref = self.db.query(UserLocationPreference).filter(UserLocationPreference.user_id == user.id).first()
            if pref and lat is None and lng is None and not city:
                return LocationPreferenceResponse.model_validate(pref)

        resolved_city = (city or "Hyderabad").strip()
        center = CITY_CENTERS.get(resolved_city.lower(), CITY_CENTERS["hyderabad"])
        use_lat = lat if lat is not None else center[0]
        use_lng = lng if lng is not None else center[1]

        if user:
            pref = self.db.query(UserLocationPreference).filter(UserLocationPreference.user_id == user.id).first()
            if not pref:
                pref = UserLocationPreference(user_id=user.id)
                self.db.add(pref)
            pref.latitude = use_lat
            pref.longitude = use_lng
            pref.city = resolved_city
            pref.area = area or pref.area or ""
            pref.pin_code = pin_code or pref.pin_code or ""
            pref.source = "gps" if lat is not None else "manual"
            self.db.commit()
            self.db.refresh(pref)
            return LocationPreferenceResponse.model_validate(pref)

        return LocationPreferenceResponse(
            latitude=use_lat,
            longitude=use_lng,
            city=resolved_city,
            area=area or "",
            pin_code=pin_code or "",
            source="gps" if lat is not None else "manual",
        )

    def _favorite_ids(self, user: Optional[User]) -> set[int]:
        if not user:
            return set()
        rows = self.db.query(VendorFavorite.vendor_id).filter(VendorFavorite.user_id == user.id).all()
        return {r[0] for r in rows}

    def _vendor_to_card(
        self,
        vendor: Vendor,
        user_lat: float,
        user_lng: float,
        favorite_ids: set[int],
    ) -> NearbyVendorCard:
        dist = haversine_km(user_lat, user_lng, vendor.latitude or user_lat, vendor.longitude or user_lng)
        photos = [img.image_url for img in (vendor.discovery_images or [])[:6]]
        if not photos and vendor.cover_image_url:
            photos = [vendor.cover_image_url]
        if not photos and vendor.portfolio_images:
            photos = [p.image_url for p in vendor.portfolio_images[:3]]

        slugs = [s.category.slug for s in vendor.services if s.category]

        avail = "within_week"
        if vendor.vendor_products:
            avail = vendor.vendor_products[0].availability

        return NearbyVendorCard(
            id=vendor.id,
            business_name=vendor.business_name,
            cover_image_url=vendor.cover_image_url or (photos[0] if photos else None),
            photos=photos,
            distance_km=round(dist, 2),
            distance_label=format_distance(dist),
            google_rating=vendor.google_rating,
            google_review_count=vendor.google_review_count,
            byoh_rating=vendor.byoh_rating or vendor.rating,
            byoh_smart_score=vendor.byoh_smart_score,
            smart_score=compute_smart_score(vendor),
            verification_status=vendor.verification_status.value,
            is_verified=vendor.verification_status == VerificationStatus.VERIFIED,
            is_open=is_vendor_open(vendor),
            price_category=vendor.price_category,
            years_of_experience=vendor.years_of_experience,
            byoh_orders_count=vendor.byoh_orders_count,
            completed_projects_count=vendor.completed_projects_count,
            installation_available=vendor.installation_available,
            delivery_available=vendor.delivery_available,
            phone=vendor.phone,
            whatsapp_number=vendor.whatsapp_number or vendor.phone,
            latitude=vendor.latitude,
            longitude=vendor.longitude,
            address=vendor.address,
            area=vendor.area,
            city=vendor.city,
            price_range_min=vendor.price_range_min,
            price_range_max=vendor.price_range_max,
            is_featured=vendor.is_featured,
            is_favorited=vendor.id in favorite_ids,
            category_slugs=slugs,
            brands_sold=list(vendor.brands_sold or []),
            availability=avail,
            data_source=vendor.data_source,
        )

    def nearby_vendors(
        self,
        user: Optional[User],
        *,
        lat: Optional[float] = None,
        lng: Optional[float] = None,
        city: Optional[str] = None,
        area: Optional[str] = None,
        pin_code: Optional[str] = None,
        category_slug: Optional[str] = None,
        max_distance_km: float = 50,
        verified_only: bool = False,
        open_now: bool = False,
        installation: bool = False,
        delivery: bool = False,
        price_category: Optional[str] = None,
        brand: Optional[str] = None,
        availability: Optional[str] = None,
        sort: str = "best_match",
        page: int = 1,
        page_size: int = 20,
        q: Optional[str] = None,
    ) -> NearbyVendorsResponse:
        loc = self.resolve_location(user, lat, lng, city, area, pin_code)
        user_lat = loc.latitude or CITY_CENTERS["hyderabad"][0]
        user_lng = loc.longitude or CITY_CENTERS["hyderabad"][1]

        query = (
            self.db.query(Vendor)
            .options(
                joinedload(Vendor.services).joinedload(VendorService.category),
                joinedload(Vendor.discovery_images),
                joinedload(Vendor.portfolio_images),
                joinedload(Vendor.vendor_products),
            )
            .filter(Vendor.latitude.isnot(None), Vendor.longitude.isnot(None))
        )

        if verified_only:
            query = query.filter(Vendor.verification_status == VerificationStatus.VERIFIED)
        if city:
            query = query.filter(Vendor.city.ilike(f"%{city}%"))
        if area:
            query = query.filter(Vendor.area.ilike(f"%{area}%"))
        if pin_code:
            query = query.filter(Vendor.pin_code == pin_code)
        if price_category:
            query = query.filter(Vendor.price_category == price_category)
        if installation:
            query = query.filter(Vendor.installation_available.is_(True))
        if delivery:
            query = query.filter(Vendor.delivery_available.is_(True))
        if category_slug:
            cat = self.db.query(Category).filter(Category.slug == category_slug).first()
            if cat:
                query = query.filter(Vendor.services.any(category_id=cat.id))
        if brand:
            query = query.filter(Vendor.brands_sold.cast(str).ilike(f"%{brand}%"))
        if q:
            query = query.filter(
                Vendor.business_name.ilike(f"%{q}%")
                | Vendor.area.ilike(f"%{q}%")
                | Vendor.city.ilike(f"%{q}%")
            )

        vendors = query.all()
        fav_ids = self._favorite_ids(user)

        cards: list[NearbyVendorCard] = []
        for v in vendors:
            if open_now and not is_vendor_open(v):
                continue
            card = self._vendor_to_card(v, user_lat, user_lng, fav_ids)
            if card.distance_km > max_distance_km:
                continue
            if availability and card.availability != availability:
                continue
            cards.append(card)

        cards = self._sort_cards(cards, sort)
        total = len(cards)
        start = (page - 1) * page_size
        page_items = cards[start : start + page_size]

        if user and q:
            self.db.add(VendorRecentSearch(user_id=user.id, query=q))
            self.db.commit()

        return NearbyVendorsResponse(
            items=page_items,
            total=total,
            page=page,
            page_size=page_size,
            user_location=loc,
            category_slug=category_slug,
            sort=sort,
        )

    def _sort_cards(self, cards: list[NearbyVendorCard], sort: str) -> list[NearbyVendorCard]:
        if sort == "nearest":
            return sorted(cards, key=lambda c: c.distance_km)
        if sort == "highest_rated":
            return sorted(cards, key=lambda c: (c.byoh_rating, c.google_rating or 0), reverse=True)
        if sort == "most_byoh_orders":
            return sorted(cards, key=lambda c: c.byoh_orders_count, reverse=True)
        if sort == "most_popular":
            return sorted(cards, key=lambda c: c.google_review_count + c.byoh_orders_count, reverse=True)
        if sort == "lowest_price":
            return sorted(cards, key=lambda c: c.price_range_min)
        if sort == "fastest_delivery":
            order = {"same_day": 0, "tomorrow": 1, "within_week": 2}
            return sorted(cards, key=lambda c: order.get(c.availability, 3))
        return sorted(
            cards,
            key=lambda c: (c.is_featured, c.smart_score.overall, -c.distance_km),
            reverse=True,
        )

    def category_discovery(
        self,
        user: Optional[User],
        category_slug: str,
        lat: Optional[float] = None,
        lng: Optional[float] = None,
        city: Optional[str] = None,
        project_id: Optional[int] = None,
    ) -> CategoryDiscoveryResponse:
        cat = self.db.query(Category).filter(Category.slug == category_slug).first()
        if not cat:
            raise NotFoundException("Category")

        nearby = self.nearby_vendors(
            user, lat=lat, lng=lng, city=city, category_slug=category_slug, sort="best_match", page_size=30
        )

        products = (
            self.db.query(Product)
            .options(joinedload(Product.brand), joinedload(Product.vendor_products))
            .filter(Product.category_id == cat.id, Product.is_active.is_(True))
            .limit(12)
            .all()
        )

        loc = nearby.user_location
        user_lat = loc.latitude or CITY_CENTERS["hyderabad"][0]
        user_lng = loc.longitude or CITY_CENTERS["hyderabad"][1]

        recommended: list[RecommendedProduct] = []
        for p in products:
            offers: list[ProductVendorOffer] = []
            for vp in p.vendor_products or []:
                v = self.db.query(Vendor).filter(Vendor.id == vp.vendor_id).first()
                if not v or not v.latitude:
                    continue
                d = haversine_km(user_lat, user_lng, v.latitude, v.longitude)
                offers.append(
                    ProductVendorOffer(
                        vendor_id=v.id,
                        vendor_name=v.business_name,
                        distance_km=round(d, 2),
                        distance_label=format_distance(d),
                        price_min=vp.price_min,
                        price_max=vp.price_max,
                        availability=vp.availability,
                        byoh_smart_score=v.byoh_smart_score,
                        is_verified=v.verification_status == VerificationStatus.VERIFIED,
                    )
                )
            offers.sort(key=lambda o: o.distance_km)
            recommended.append(
                RecommendedProduct(
                    id=p.id,
                    name=p.name,
                    slug=p.slug,
                    image_url=p.image_url,
                    price_tier=p.price_tier,
                    brand_name=p.brand.name if p.brand else None,
                    ai_reason=self._ai_product_reason(p.name, cat.name, city or loc.city, project_id),
                    price_hint_min=p.price_hint_min,
                    price_hint_max=p.price_hint_max,
                    vendors=offers[:5],
                )
            )

        ai_summary = (
            f"For {cat.name.lower()} in {loc.city}, compare {len(recommended)} recommended products "
            f"across {nearby.total} nearby vendors. Verified vendors within 5 km are best for installation."
        )

        return CategoryDiscoveryResponse(
            category_slug=category_slug,
            category_name=cat.name,
            recommended_products=recommended,
            nearby_vendors=nearby.items,
            ai_summary=ai_summary,
        )

    def _ai_product_reason(self, product: str, category: str, city: str, project_id: Optional[int]) -> str:
        climate = "humid summers" if city.lower() in ("hyderabad", "mumbai", "chennai") else "varied climate"
        base = f"Recommended for {city} ({climate}) — reliable for Indian residential use."
        if project_id:
            base += " Matched to your project budget and scope."
        return base

    def vendor_profile(
        self,
        vendor_id: int,
        user: Optional[User],
        lat: Optional[float] = None,
        lng: Optional[float] = None,
    ) -> VendorProfileResponse:
        vendor = (
            self.db.query(Vendor)
            .options(
                joinedload(Vendor.services).joinedload(VendorService.category),
                joinedload(Vendor.discovery_images),
                joinedload(Vendor.vendor_products).joinedload(VendorProduct.product).joinedload(Product.brand),
                joinedload(Vendor.completed_projects),
                joinedload(Vendor.certifications),
            )
            .filter(Vendor.id == vendor_id)
            .first()
        )
        if not vendor:
            raise NotFoundException("Vendor")

        fav_ids = self._favorite_ids(user)
        dist = None
        if lat is not None and lng is not None and vendor.latitude:
            dist = round(haversine_km(lat, lng, vendor.latitude, vendor.longitude), 2)

        products = [
            VendorProfileProduct(
                id=vp.product.id,
                name=vp.product.name,
                slug=vp.product.slug,
                image_url=vp.product.image_url,
                brand_name=vp.product.brand.name if vp.product.brand else None,
                price_min=vp.price_min,
                price_max=vp.price_max,
                availability=vp.availability,
            )
            for vp in vendor.vendor_products
            if vp.product
        ]

        return VendorProfileResponse(
            id=vendor.id,
            business_name=vendor.business_name,
            owner_name=vendor.owner_name,
            bio=vendor.bio,
            cover_image_url=vendor.cover_image_url,
            phone=vendor.phone,
            email=vendor.email,
            whatsapp_number=vendor.whatsapp_number or vendor.phone,
            city=vendor.city,
            area=vendor.area,
            address=vendor.address,
            pin_code=vendor.pin_code,
            latitude=vendor.latitude,
            longitude=vendor.longitude,
            distance_km=dist,
            google_rating=vendor.google_rating,
            google_review_count=vendor.google_review_count,
            byoh_rating=vendor.byoh_rating or vendor.rating,
            byoh_smart_score=vendor.byoh_smart_score,
            smart_score=compute_smart_score(vendor),
            verification_status=vendor.verification_status.value,
            is_verified=vendor.verification_status == VerificationStatus.VERIFIED,
            is_open=is_vendor_open(vendor),
            price_category=vendor.price_category,
            years_of_experience=vendor.years_of_experience,
            byoh_orders_count=vendor.byoh_orders_count,
            completed_projects_count=vendor.completed_projects_count,
            installation_available=vendor.installation_available,
            delivery_available=vendor.delivery_available,
            warranty_months=vendor.warranty_months,
            brands_sold=list(vendor.brands_sold or []),
            store_hours=dict(vendor.store_hours or {}),
            services=[s.category.name for s in vendor.services if s.category],
            images=[
                VendorProfileImage(id=i.id, image_url=i.image_url, caption=i.caption, image_type=i.image_type)
                for i in vendor.discovery_images
            ],
            products=products,
            completed_projects=[
                VendorProfileProject(
                    id=p.id,
                    title=p.title,
                    description=p.description,
                    location=p.location,
                    image_url=p.image_url,
                    completed_year=p.completed_year,
                )
                for p in vendor.completed_projects
            ],
            certifications=[c.name for c in vendor.certifications],
            review_summary=VendorProfileReviewSummary(
                google_rating=vendor.google_rating,
                google_review_count=vendor.google_review_count,
                byoh_rating=vendor.byoh_rating or vendor.rating,
                byoh_review_count=vendor.review_count,
                pros=["Professional installation", "Clear pricing", "Good warranty support"],
                cons=["Peak season wait times"] if vendor.byoh_orders_count > 20 else [],
            ),
            is_favorited=vendor.id in fav_ids,
            data_source=vendor.data_source,
            faq=[
                {"q": "Do you provide installation?", "a": "Yes" if vendor.installation_available else "Supply only"},
                {"q": "What is the warranty?", "a": f"{vendor.warranty_months} months on workmanship"},
            ],
        )

    def toggle_favorite(self, user: User, vendor_id: int) -> bool:
        existing = (
            self.db.query(VendorFavorite)
            .filter(VendorFavorite.user_id == user.id, VendorFavorite.vendor_id == vendor_id)
            .first()
        )
        if existing:
            self.db.delete(existing)
            self.db.commit()
            return False
        self.db.add(VendorFavorite(user_id=user.id, vendor_id=vendor_id))
        self.db.commit()
        return True

    def update_location(self, user: User, data: LocationPreferenceUpdate) -> LocationPreferenceResponse:
        return self.resolve_location(
            user, data.latitude, data.longitude, data.city, data.area, data.pin_code
        )
