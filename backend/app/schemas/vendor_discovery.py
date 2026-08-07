"""Pydantic schemas for nearby vendor discovery."""

from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict, Field

PriceCategory = Literal["budget", "standard", "premium", "luxury"]
SortOption = Literal[
    "nearest",
    "highest_rated",
    "most_byoh_orders",
    "most_popular",
    "lowest_price",
    "fastest_delivery",
    "best_match",
]
AvailabilityFilter = Literal["same_day", "tomorrow", "within_week"]


class LocationPreferenceUpdate(BaseModel):
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    city: str = ""
    area: str = ""
    pin_code: str = ""
    source: Literal["gps", "manual"] = "manual"


class LocationPreferenceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    latitude: Optional[float] = None
    longitude: Optional[float] = None
    city: str = ""
    area: str = ""
    pin_code: str = ""
    source: str = "manual"
    updated_at: Optional[datetime] = None


class SmartScoreBreakdown(BaseModel):
    google_rating: float = 0
    verified_projects: float = 0
    repeat_customers: float = 0
    response_time: float = 0
    complaint_rate: float = 0
    warranty: float = 0
    pricing_transparency: float = 0
    quality: float = 0
    overall: float = 0


class NearbyVendorCard(BaseModel):
    id: int
    business_name: str
    cover_image_url: Optional[str] = None
    photos: list[str] = []
    distance_km: float
    distance_label: str
    google_rating: Optional[float] = None
    google_review_count: int = 0
    byoh_rating: float = 0
    byoh_smart_score: float = 0
    smart_score: SmartScoreBreakdown
    verification_status: str
    is_verified: bool
    is_open: bool
    price_category: str
    years_of_experience: int
    byoh_orders_count: int
    completed_projects_count: int
    installation_available: bool
    delivery_available: bool
    phone: str
    whatsapp_number: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    address: str = ""
    area: str = ""
    city: str
    price_range_min: float
    price_range_max: float
    is_featured: bool = False
    is_favorited: bool = False
    category_slugs: list[str] = []
    brands_sold: list[str] = []
    availability: str = "within_week"
    data_source: str = "byoh"


class NearbyVendorsResponse(BaseModel):
    items: list[NearbyVendorCard]
    total: int
    page: int
    page_size: int
    user_location: LocationPreferenceResponse
    category_slug: Optional[str] = None
    sort: str = "best_match"


class ProductVendorOffer(BaseModel):
    vendor_id: int
    vendor_name: str
    distance_km: float
    distance_label: str
    price_min: float
    price_max: float
    availability: str
    byoh_smart_score: float
    is_verified: bool


class RecommendedProduct(BaseModel):
    id: int
    name: str
    slug: str
    image_url: str
    price_tier: str
    brand_name: Optional[str] = None
    ai_reason: str
    price_hint_min: float
    price_hint_max: float
    vendors: list[ProductVendorOffer] = []


class CategoryDiscoveryResponse(BaseModel):
    category_slug: str
    category_name: str
    recommended_products: list[RecommendedProduct]
    nearby_vendors: list[NearbyVendorCard]
    ai_summary: str = ""


class VendorProfileImage(BaseModel):
    id: int
    image_url: str
    caption: str
    image_type: str


class VendorProfileProject(BaseModel):
    id: int
    title: str
    description: str
    location: str
    image_url: str
    completed_year: Optional[int] = None


class VendorProfileProduct(BaseModel):
    id: int
    name: str
    slug: str
    image_url: str
    brand_name: Optional[str] = None
    price_min: float
    price_max: float
    availability: str


class VendorProfileReviewSummary(BaseModel):
    google_rating: Optional[float] = None
    google_review_count: int = 0
    byoh_rating: float = 0
    byoh_review_count: int = 0
    pros: list[str] = []
    cons: list[str] = []


class VendorProfileResponse(BaseModel):
    id: int
    business_name: str
    owner_name: str
    bio: Optional[str] = None
    cover_image_url: Optional[str] = None
    phone: str
    email: str
    whatsapp_number: Optional[str] = None
    city: str
    area: str
    address: str
    pin_code: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    distance_km: Optional[float] = None
    google_rating: Optional[float] = None
    google_review_count: int = 0
    byoh_rating: float = 0
    byoh_smart_score: float = 0
    smart_score: SmartScoreBreakdown
    verification_status: str
    is_verified: bool
    is_open: bool
    price_category: str
    years_of_experience: int
    byoh_orders_count: int
    completed_projects_count: int
    installation_available: bool
    delivery_available: bool
    warranty_months: int
    brands_sold: list[str] = []
    store_hours: dict = {}
    services: list[str] = []
    images: list[VendorProfileImage] = []
    products: list[VendorProfileProduct] = []
    completed_projects: list[VendorProfileProject] = []
    certifications: list[str] = []
    review_summary: VendorProfileReviewSummary
    is_favorited: bool = False
    data_source: str = "byoh"
    faq: list[dict[str, str]] = []


class VendorSearchResponse(BaseModel):
    vendors: list[NearbyVendorCard]
    products: list[RecommendedProduct]
    query: str


class FavoriteResponse(BaseModel):
    vendor_id: int
    favorited: bool
