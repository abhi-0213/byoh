const API_BASE =
  process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function formatApiError(detail: unknown): string {
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((item) => {
        if (typeof item === 'object' && item && 'msg' in item) {
          return String((item as { msg: string }).msg);
        }
        return String(item);
      })
      .join('. ');
  }
  return 'Request failed';
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  token?: string | null,
  timeoutMs?: number,
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const signal =
    timeoutMs && timeoutMs > 0 ? AbortSignal.timeout(timeoutMs) : options.signal;

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'TimeoutError') {
      throw new ApiError(504, 'Request timed out. Is the backend running?');
    }
    throw new ApiError(
      0,
      'Cannot reach the API. Start backend: cd backend && uvicorn app.main:app --reload',
    );
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Request failed' }));
    throw new ApiError(response.status, formatApiError(error.detail));
  }

  if (response.status === 204) return {} as T;
  return response.json();
}

export const api = {
  get: <T>(endpoint: string, token?: string | null, timeoutMs?: number) =>
    request<T>(endpoint, { method: 'GET' }, token, timeoutMs),
  post: <T>(endpoint: string, data: unknown, token?: string | null, timeoutMs?: number) =>
    request<T>(endpoint, { method: 'POST', body: JSON.stringify(data) }, token, timeoutMs),
  patch: <T>(endpoint: string, data: unknown, token?: string | null, timeoutMs?: number) =>
    request<T>(endpoint, { method: 'PATCH', body: JSON.stringify(data) }, token, timeoutMs),
  delete: (endpoint: string, token?: string | null, timeoutMs?: number) =>
    request<void>(endpoint, { method: 'DELETE' }, token, timeoutMs),
};

export { API_BASE };
