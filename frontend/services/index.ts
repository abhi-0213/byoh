import { api } from "@/lib/api";
import type {
  Booking,
  Category,
  PaginatedResponse,
  Project,
  ProjectDashboard,
  ProjectScope,
  Review,
  User,
  Vendor,
} from "@/types";

export const userService = {
  getMe: (token: string) => api.get<User>("/users/me", token),
  updateMe: (data: Partial<User>, token: string) =>
    api.patch<User>("/users/me", data, token),
  list: (token: string) => api.get<PaginatedResponse<User>>("/users", token),
};

export const projectService = {
  list: (token: string) => api.get<PaginatedResponse<Project>>("/projects", token),
  get: (id: number, token: string) => api.get<Project>(`/projects/${id}`, token),
  getDashboard: (id: number, token: string) =>
    api.get<ProjectDashboard>(`/projects/${id}/dashboard`, token),
  create: (
    data: Omit<Project, "id" | "owner_id" | "progress" | "created_at" | "updated_at"> & {
      category_ids?: number[];
      project_scope?: ProjectScope;
      scope_data?: { service_quantities?: unknown[] };
      budget?: number | null;
    },
    token: string
  ) => api.post<Project>("/projects", data, token),
  update: (id: number, data: Partial<Project>, token: string) =>
    api.patch<Project>(`/projects/${id}`, data, token),
  delete: (id: number, token: string) => api.delete(`/projects/${id}`, token),
};

export const categoryService = {
  list: () => api.get<PaginatedResponse<Category>>("/categories"),
  get: (id: number) => api.get<Category>(`/categories/${id}`),
  getBySlug: (slug: string) => api.get<Category>(`/categories/slug/${slug}`),
};

export const vendorService = {
  list: (params?: { city?: string; category_id?: number }) => {
    const search = new URLSearchParams();
    if (params?.city) search.set("city", params.city);
    if (params?.category_id) search.set("category_id", String(params.category_id));
    const qs = search.toString();
    return api.get<PaginatedResponse<Vendor>>(`/vendors${qs ? `?${qs}` : ""}`);
  },
  get: (id: number) => api.get<Vendor>(`/vendors/${id}`),
  getMe: (token: string) => api.get<Vendor>("/vendors/me", token),
  create: (data: Partial<Vendor> & { category_ids?: number[] }, token: string) =>
    api.post<Vendor>("/vendors", data, token),
};

export const bookingService = {
  list: (token: string) => api.get<PaginatedResponse<Booking>>("/bookings", token),
  create: (
    data: { vendor_id: number; project_id: number; category_id: number; message?: string },
    token: string
  ) => api.post<Booking>("/bookings", data, token),
  update: (id: number, data: { status?: string; message?: string }, token: string) =>
    api.patch<Booking>(`/bookings/${id}`, data, token),
};

export const reviewService = {
  listByVendor: (vendorId: number) =>
    api.get<PaginatedResponse<Review>>(`/reviews/vendor/${vendorId}`),
  create: (
    data: { vendor_id: number; rating: number; comment?: string },
    token: string
  ) => api.post<Review>("/reviews", data, token),
};

const AI_TIMEOUT_MS = 360_000; // 6 min — first Ollama load can be slow on CPU

export const aiService = {
  status: (token: string) =>
    api.get<{ reachable: boolean; model: string; model_loaded: boolean; timeout_seconds: number }>(
      "/ai/status",
      token
    ),
  estimate: (
    data: {
      plot_size: number;
      built_up_area: number;
      floors: number;
      city: string;
      budget?: number;
      project_scope?: ProjectScope;
      category_ids?: number[];
      work_area?: number;
      service_quantities?: Array<{
        category_id: number;
        slug: string;
        measure_type: string;
        quantity: number | string;
        details?: Record<string, string | number | boolean | string[]>;
      }>;
      categories?: string[];
    },
    token: string
  ) =>
    api.post<{
      total_estimate: number;
      breakdown: Record<string, number>;
      confidence: number;
      notes: string;
      methodology: string;
    }>("/ai/estimate", data, token, AI_TIMEOUT_MS),
  analyzePhoto: (
    data: { image_base64?: string; note?: string; category_slugs?: string[] },
    token: string
  ) =>
    api.post<{
      detected_items: Array<{
        service_slug: string;
        label: string;
        suggested_quantity: number | string;
        measure_type: string;
        confidence: number;
      }>;
      summary: string;
      used_vision: boolean;
      tip: string;
    }>("/ai/analyze-photo", data, token, AI_TIMEOUT_MS),
  recommend: (
    data: { project_id: number; budget: number; construction_stage: string; preferences?: string[] },
    token: string
  ) =>
    api.post<{
      recommendations: Array<{ category: string; priority: string; reason: string; estimated_cost: number }>;
      summary: string;
    }>("/ai/recommend", data, token, AI_TIMEOUT_MS),
};

import type {
  DreamDesign,
  HealthMetric,
  HomeHealth,
  InspectResult,
  KnowledgeArticle,
  MaterialCalcResult,
  ProjectDocument,
  QuoteAnalysis,
  Reminder,
  Roadmap,
  SavedDesign,
  SiteReport,
  TimelineStage,
} from "@/types/companion";

export const companionService = {
  dashboardReminders: (token: string) => api.get<Reminder[]>("/companion/reminders", token),
  knowledge: (params?: { topic?: string; q?: string }) => {
    const qs = new URLSearchParams();
    if (params?.topic) qs.set("topic", params.topic);
    if (params?.q) qs.set("q", params.q);
    const q = qs.toString();
    return api.get<{ topics: string[]; articles: KnowledgeArticle[] }>(`/companion/knowledge${q ? `?${q}` : ""}`);
  },
  benchmarks: (city?: string, area?: number) => {
    const qs = new URLSearchParams();
    if (city) qs.set("city", city);
    if (area) qs.set("area", String(area));
    return api.get<{ city: string; built_up_area: number; sample_size: number; metrics: Array<{ label: string; value: number; unit: string; percentile: number }>; charts: Record<string, unknown[]> }>(`/companion/benchmarks?${qs}`);
  },
  calculateMaterial: (data: { calc_type: string; length_ft: number; width_ft?: number; height_ft?: number; wastage_pct?: number; grade?: string }) =>
    api.post<MaterialCalcResult>("/companion/calculators", data),
  inspect: (token: string, note?: string, area?: string) =>
    api.post<InspectResult>(`/companion/inspect?note=${encodeURIComponent(note ?? "")}&area=${encodeURIComponent(area ?? "general")}`, {}, token),
  forgetting: (token: string, projectId?: number) =>
    api.get<{ intro: string; items: Array<{ item: string; category: string; urgency: string; cost_if_missed: string; when_to_plan: string }>; proactive_tip: string }>(
      `/companion/forgetting${projectId ? `?project_id=${projectId}` : ""}`,
      token
    ),
  dreamGallery: () => api.get<{ categories: string[]; styles: string[]; designs: DreamDesign[] }>("/companion/dream-gallery"),
  savedDesigns: (token: string) => api.get<SavedDesign[]>("/companion/saved-designs", token),
  saveDesign: (data: { design_id: string; title?: string; collection?: string; image_url?: string; tags?: string[] }, token: string) =>
    api.post<SavedDesign>("/companion/saved-designs", data, token),
  roadmap: (projectId: number, token: string) => api.get<Roadmap>(`/companion/projects/${projectId}/roadmap`, token),
  toggleChecklist: (itemId: number, completed: boolean, token: string) =>
    api.patch<{ checklist_items: Array<{ id: number; completed: boolean }> }>(`/companion/roadmap/checklist/${itemId}`, { completed }, token),
  reminders: (projectId: number, token: string) => api.get<Reminder[]>(`/companion/projects/${projectId}/reminders`, token),
  analyzeQuote: (projectId: number, filename: string, token: string) =>
    api.post<QuoteAnalysis>("/companion/quotes/analyze", { project_id: projectId, filename }, token),
  quotes: (projectId: number, token: string) => api.get<QuoteAnalysis[]>(`/companion/projects/${projectId}/quotes`, token),
  passport: (projectId: number, token: string) =>
    api.get<{ project_name: string; sections: Array<{ title: string; items: Record<string, unknown>[] }> }>(`/companion/projects/${projectId}/passport`, token),
  health: (projectId: number, token: string) => api.get<HomeHealth>(`/companion/projects/${projectId}/health`, token),
  budgetOptimizer: (projectId: number, token: string) =>
    api.get<{ total_potential_saving: number; suggestions: Array<{ category: string; current_choice: string; suggested_choice: string; estimated_saving: number; quality_impact: string; reason: string }> }>(
      `/companion/projects/${projectId}/budget-optimizer`,
      token
    ),
  siteReports: (projectId: number, token: string) => api.get<SiteReport[]>(`/companion/projects/${projectId}/site-reports`, token),
  createSiteReport: (projectId: number, data: Partial<SiteReport>, token: string) =>
    api.post<SiteReport>(`/companion/projects/${projectId}/site-reports`, data, token),
  timeline: (projectId: number, token: string) =>
    api.get<{ overall_progress: number; stages: TimelineStage[] }>(`/companion/projects/${projectId}/timeline`, token),
  documents: (projectId: number, token: string, folder?: string) =>
    api.get<ProjectDocument[]>(`/companion/projects/${projectId}/documents${folder ? `?folder=${folder}` : ""}`, token),
  maintenance: (projectId: number, token: string) =>
    api.get<{ maintenance_mode: boolean; items: Array<{ task: string; frequency: string; next_due: string; priority: string; estimated_cost: number }> }>(
      `/companion/projects/${projectId}/maintenance`,
      token
    ),
  enableMaintenance: (projectId: number, token: string) =>
    api.post<{ maintenance_mode: boolean }>(`/companion/projects/${projectId}/maintenance/enable`, {}, token),
  vastu: (token: string) =>
    api.post<{ summary: string; overall_score: number; rooms: Array<{ room: string; current: string; ideal: string; score: number; suggestion: string }> }>(
      "/companion/vastu",
      {},
      token
    ),
  vendorRecommendations: (projectId: number, token: string) =>
    api.get<{ recommendations: Array<{ vendor_id: number; name: string; match_score: number; specialization: string; reason: string; estimated_quote: string; availability: string }> }>(
      `/companion/projects/${projectId}/vendors`,
      token
    ),
  analytics: (projectId: number, token: string) =>
    api.get<{ budget_used_pct: number; budget_remaining: number; construction_progress: number; upcoming_payments: Array<{ label: string; amount: number; due: string }>; category_spending: Array<{ category: string; spent: number; budget: number }>; timeline_data: Array<{ month: string; planned: number; actual: number }> }>(
      `/companion/projects/${projectId}/analytics`,
      token
    ),
};

import type {
  CategoryDiscoveryResponse,
  DiscoveryFilters,
  LocationPreference,
  NearbyVendorsResponse,
  VendorProfileResponse,
} from "@/types/vendor-discovery";

function discoveryQuery(params: Record<string, string | number | boolean | undefined>) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== "" && v !== false) qs.set(k, String(v));
  });
  const q = qs.toString();
  return q ? `?${q}` : "";
}

export const vendorDiscoveryService = {
  nearby: (params: Partial<DiscoveryFilters> & {
    lat?: number;
    lng?: number;
    city?: string;
    area?: string;
    pin_code?: string;
    category_slug?: string;
    page?: number;
    page_size?: number;
  }, token?: string | null) =>
    api.get<NearbyVendorsResponse>(
      `/discovery/vendors/nearby${discoveryQuery({
        lat: params.lat,
        lng: params.lng,
        city: params.city,
        area: params.area,
        pin_code: params.pin_code,
        category_slug: params.category_slug,
        max_distance_km: params.max_distance_km ?? 50,
        verified_only: params.verified_only,
        open_now: params.open_now,
        installation: params.installation,
        delivery: params.delivery,
        price_category: params.price_category,
        brand: params.brand,
        availability: params.availability,
        sort: params.sort ?? "best_match",
        page: params.page ?? 1,
        page_size: params.page_size ?? 20,
        q: params.q,
      })}`,
      token
    ),

  category: (slug: string, params?: { lat?: number; lng?: number; city?: string; project_id?: number }, token?: string | null) =>
    api.get<CategoryDiscoveryResponse>(
      `/discovery/categories/${slug}${discoveryQuery({
        lat: params?.lat,
        lng: params?.lng,
        city: params?.city,
        project_id: params?.project_id,
      })}`,
      token
    ),

  profile: (vendorId: number, params?: { lat?: number; lng?: number }, token?: string | null) =>
    api.get<VendorProfileResponse>(
      `/discovery/vendors/${vendorId}/profile${discoveryQuery({ lat: params?.lat, lng: params?.lng })}`,
      token
    ),

  toggleFavorite: (vendorId: number, token: string) =>
    api.post<{ vendor_id: number; favorited: boolean }>(`/discovery/vendors/${vendorId}/favorite`, {}, token),

  getLocation: (token: string) => api.get<LocationPreference>("/discovery/location", token),

  updateLocation: (
    data: {
      latitude?: number;
      longitude?: number;
      city: string;
      area?: string;
      pin_code?: string;
      source?: "gps" | "manual";
    },
    token: string
  ) => api.put<LocationPreference>("/discovery/location", data, token),

  search: (q: string, params?: { lat?: number; lng?: number; city?: string }, token?: string | null) =>
    api.get<{ vendors: NearbyVendorsResponse["items"]; products: CategoryDiscoveryResponse["recommended_products"]; query: string }>(
      `/discovery/search${discoveryQuery({ q, lat: params?.lat, lng: params?.lng, city: params?.city })}`,
      token
    ),
};
