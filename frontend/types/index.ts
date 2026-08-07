export type UserRole = "customer" | "vendor" | "admin";

export type ConstructionStage =
  | "planning"
  | "foundation"
  | "structure"
  | "finishing"
  | "completed";

export type ProjectScope = "full_build" | "partial_work";

export type BookingStatus = "pending" | "accepted" | "rejected" | "completed";

export type VerificationStatus = "pending" | "verified" | "rejected";

export interface User {
  id: number;
  clerk_id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  city?: string;
  avatar_url?: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
}

export interface Project {
  id: number;
  owner_id: number;
  name: string;
  city: string;
  plot_size: number;
  built_up_area: number;
  floors: number;
  budget?: number | null;
  construction_stage: ConstructionStage;
  project_scope?: ProjectScope;
  expected_completion?: string;
  progress: number;
  scope_data?: { service_quantities?: Array<Record<string, unknown>> } | null;
  maintenance_mode?: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProjectDashboard extends Project {
  categories_count: number;
  categories: ProjectCategoryItem[];
  bookings_count: number;
  recent_activities: string[];
  upcoming_tasks: string[];
}

export interface ProjectCategoryItem {
  id: number;
  category_id: number;
  name: string;
  slug: string;
  status: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  hero_image: string;
  estimated_cost_min: number;
  estimated_cost_max: number;
  is_active: boolean;
  created_at: string;
}

export interface VendorService {
  id: number;
  category_id: number;
  category_name?: string;
}

export interface PortfolioImage {
  id: number;
  image_url: string;
  caption: string;
}

export interface Vendor {
  id: number;
  user_id: number;
  business_name: string;
  owner_name: string;
  phone: string;
  email: string;
  city: string;
  gst_number?: string;
  years_of_experience: number;
  areas_served: string;
  price_range_min: number;
  price_range_max: number;
  rating: number;
  review_count: number;
  verification_status: VerificationStatus;
  bio?: string;
  created_at: string;
  services: VendorService[];
  portfolio_images: PortfolioImage[];
}

export interface Booking {
  id: number;
  customer_id: number;
  vendor_id: number;
  project_id: number;
  category_id: number;
  status: BookingStatus;
  message?: string;
  created_at: string;
  updated_at: string;
  vendor_name?: string;
  category_name?: string;
  project_name?: string;
}

export interface Review {
  id: number;
  customer_id: number;
  vendor_id: number;
  booking_id?: number;
  rating: number;
  comment?: string;
  created_at: string;
  customer_name?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
}
