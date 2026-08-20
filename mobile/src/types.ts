export type ConstructionStage =
  | 'planning'
  | 'foundation'
  | 'structure'
  | 'finishing'
  | 'completed';

export type ProjectScope = 'full_build' | 'partial_work';

export type UserRole = 'customer' | 'vendor' | 'admin';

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
  name: string;
  city: string;
  plot_size: number;
  built_up_area: number;
  floors: number;
  budget?: number | null;
  construction_stage: ConstructionStage;
  project_scope?: ProjectScope;
  progress: number;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  estimated_cost_min: number;
  estimated_cost_max: number;
  hero_image?: string;
  is_active?: boolean;
}

export interface Vendor {
  id: number;
  business_name: string;
  owner_name: string;
  city: string;
  phone: string;
  years_of_experience: number;
  rating: number;
  review_count: number;
  price_range_min: number;
  price_range_max: number;
  bio?: string;
  verification_status: 'pending' | 'verified' | 'rejected';
  categories: string[];
  services?: Array<{ id: number; category_id: number; category_name?: string }>;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
}

export interface CompanionModule {
  id: string;
  title: string;
  description: string;
  icon: string;
  scope: 'project' | 'global';
  colors: [string, string];
}
