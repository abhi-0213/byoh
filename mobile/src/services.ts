import { api } from './api';
import type { Category, PaginatedResponse, Project, User, Vendor } from './types';

/** Dev token matches backend Clerk bypass used by the Next.js frontend. */
export const DEV_TOKEN = 'dev-token';

export const userService = {
  getMe: (token: string) => api.get<User>('/users/me', token),
  updateMe: (data: Partial<User>, token: string) =>
    api.patch<User>('/users/me', data, token),
};

export const projectService = {
  list: (token: string) => api.get<PaginatedResponse<Project>>('/projects', token),
  get: (id: number, token: string) => api.get<Project>(`/projects/${id}`, token),
  create: (
    data: {
      name: string;
      city: string;
      plot_size: number;
      built_up_area: number;
      floors: number;
      budget?: number | null;
      construction_stage?: string;
      project_scope?: string;
      category_ids?: number[];
    },
    token: string,
  ) => api.post<Project>('/projects', data, token),
};

export const categoryService = {
  list: () => api.get<PaginatedResponse<Category>>('/categories'),
};

export const vendorService = {
  list: (params?: { city?: string }) => {
    const search = new URLSearchParams();
    if (params?.city) search.set('city', params.city);
    const qs = search.toString();
    return api.get<PaginatedResponse<Vendor>>(`/vendors${qs ? `?${qs}` : ''}`);
  },
  get: (id: number) => api.get<Vendor>(`/vendors/${id}`),
};

export const bookingService = {
  create: (
    data: { vendor_id: number; project_id: number; category_id: number; message?: string },
    token: string,
  ) => api.post('/bookings', data, token),
};

export const companionService = {
  forgetting: (token: string, projectId?: number) =>
    api.get<{
      intro: string;
      items: Array<{
        item: string;
        category: string;
        urgency: string;
        cost_if_missed: string;
        when_to_plan: string;
      }>;
      proactive_tip: string;
    }>(`/companion/forgetting${projectId ? `?project_id=${projectId}` : ''}`, token),
  dreamGallery: () =>
    api.get<{
      categories: string[];
      styles: string[];
      designs: Array<{ id: string; title: string; room: string; style: string; image_url: string }>;
    }>('/companion/dream-gallery'),
};
