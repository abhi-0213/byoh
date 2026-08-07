export type PriceCategory = "budget" | "standard" | "premium" | "luxury";
export type SortOption =
  | "nearest"
  | "highest_rated"
  | "most_byoh_orders"
  | "most_popular"
  | "lowest_price"
  | "fastest_delivery"
  | "best_match";
export type AvailabilityFilter = "same_day" | "tomorrow" | "within_week";

export interface LocationPreference {
  latitude?: number | null;
  longitude?: number | null;
  city: string;
  area: string;
  pin_code: string;
  source: "gps" | "manual";
  updated_at?: string | null;
}

export interface SmartScoreBreakdown {
  google_rating: number;
  verified_projects: number;
  repeat_customers: number;
  response_time: number;
  complaint_rate: number;
  warranty: number;
  pricing_transparency: number;
  quality: number;
  overall: number;
}

export interface NearbyVendorCard {
  id: number;
  business_name: string;
  cover_image_url?: string | null;
  photos: string[];
  distance_km: number;
  distance_label: string;
  google_rating?: number | null;
  google_review_count: number;
  byoh_rating: number;
  byoh_smart_score: number;
  smart_score: SmartScoreBreakdown;
  verification_status: string;
  is_verified: boolean;
  is_open: boolean;
  price_category: string;
  years_of_experience: number;
  byoh_orders_count: number;
  completed_projects_count: number;
  installation_available: boolean;
  delivery_available: boolean;
  phone: string;
  whatsapp_number?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  address: string;
  area: string;
  city: string;
  price_range_min: number;
  price_range_max: number;
  is_featured: boolean;
  is_favorited: boolean;
  category_slugs: string[];
  brands_sold: string[];
  availability: string;
  data_source: string;
}

export interface NearbyVendorsResponse {
  items: NearbyVendorCard[];
  total: number;
  page: number;
  page_size: number;
  user_location: LocationPreference;
  category_slug?: string | null;
  sort: string;
}

export interface ProductVendorOffer {
  vendor_id: number;
  vendor_name: string;
  distance_km: number;
  distance_label: string;
  price_min: number;
  price_max: number;
  availability: string;
  byoh_smart_score: number;
  is_verified: boolean;
}

export interface RecommendedProduct {
  id: number;
  name: string;
  slug: string;
  image_url: string;
  price_tier: string;
  brand_name?: string | null;
  ai_reason: string;
  price_hint_min: number;
  price_hint_max: number;
  vendors: ProductVendorOffer[];
}

export interface CategoryDiscoveryResponse {
  category_slug: string;
  category_name: string;
  recommended_products: RecommendedProduct[];
  nearby_vendors: NearbyVendorCard[];
  ai_summary: string;
}

export interface VendorProfileImage {
  id: number;
  image_url: string;
  caption: string;
  image_type: string;
}

export interface VendorProfileProject {
  id: number;
  title: string;
  description: string;
  location: string;
  image_url: string;
  completed_year?: number | null;
}

export interface VendorProfileProduct {
  id: number;
  name: string;
  slug: string;
  image_url: string;
  brand_name?: string | null;
  price_min: number;
  price_max: number;
  availability: string;
}

export interface VendorProfileReviewSummary {
  google_rating?: number | null;
  google_review_count: number;
  byoh_rating: number;
  byoh_review_count: number;
  pros: string[];
  cons: string[];
}

export interface VendorProfileResponse {
  id: number;
  business_name: string;
  owner_name: string;
  bio?: string | null;
  cover_image_url?: string | null;
  phone: string;
  email: string;
  whatsapp_number?: string | null;
  city: string;
  area: string;
  address: string;
  pin_code: string;
  latitude?: number | null;
  longitude?: number | null;
  distance_km?: number | null;
  google_rating?: number | null;
  google_review_count: number;
  byoh_rating: number;
  byoh_smart_score: number;
  smart_score: SmartScoreBreakdown;
  verification_status: string;
  is_verified: boolean;
  is_open: boolean;
  price_category: string;
  years_of_experience: number;
  byoh_orders_count: number;
  completed_projects_count: number;
  installation_available: boolean;
  delivery_available: boolean;
  warranty_months: number;
  brands_sold: string[];
  store_hours: Record<string, string>;
  services: string[];
  images: VendorProfileImage[];
  products: VendorProfileProduct[];
  completed_projects: VendorProfileProject[];
  certifications: string[];
  review_summary: VendorProfileReviewSummary;
  is_favorited: boolean;
  data_source: string;
  faq: Array<{ q: string; a: string }>;
}

export interface DiscoveryFilters {
  max_distance_km: number;
  verified_only: boolean;
  open_now: boolean;
  installation: boolean;
  delivery: boolean;
  price_category?: PriceCategory;
  brand?: string;
  availability?: AvailabilityFilter;
  sort: SortOption;
  q?: string;
}
