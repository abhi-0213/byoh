const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function formatApiError(detail: unknown): string {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((item) => {
        if (typeof item === "object" && item && "msg" in item) {
          const loc = "loc" in item && Array.isArray(item.loc) ? item.loc[item.loc.length - 1] : null;
          const label =
            loc === "name"
              ? "Project name"
              : loc === "city"
                ? "City"
                : loc === "plot_size"
                  ? "Plot size"
                  : loc === "built_up_area"
                    ? "Built-up area"
                    : loc === "budget"
                      ? "Budget"
                      : loc;
          return label ? `${label}: ${item.msg}` : String(item.msg);
        }
        return String(item);
      })
      .join(". ");
  }
  if (detail && typeof detail === "object" && "msg" in detail) {
    return String((detail as { msg: string }).msg);
  }
  return "Request failed";
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  token?: string | null,
  timeoutMs?: number
): Promise<T> {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  }

  const signal =
    timeoutMs && timeoutMs > 0
      ? AbortSignal.timeout(timeoutMs)
      : options.signal;

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "TimeoutError") {
      throw new ApiError(
        504,
        "AI request timed out. The model may still be loading — wait a minute and try again, or run: ollama run qwen2.5:1.5b"
      );
    }
    throw new ApiError(
      0,
      "Cannot reach the API server. Start the backend: cd backend && uvicorn app.main:app --reload"
    );
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: "Request failed" }));
    throw new ApiError(response.status, formatApiError(error.detail));
  }

  if (response.status === 204) return {} as T;
  return response.json();
}

export const api = {
  get: <T>(endpoint: string, token?: string | null, timeoutMs?: number) =>
    request<T>(endpoint, { method: "GET" }, token, timeoutMs),

  post: <T>(endpoint: string, data: unknown, token?: string | null, timeoutMs?: number) =>
    request<T>(endpoint, { method: "POST", body: JSON.stringify(data) }, token, timeoutMs),

  patch: <T>(endpoint: string, data: unknown, token?: string | null, timeoutMs?: number) =>
    request<T>(endpoint, { method: "PATCH", body: JSON.stringify(data) }, token, timeoutMs),

  delete: (endpoint: string, token?: string | null, timeoutMs?: number) =>
    request<void>(endpoint, { method: "DELETE" }, token, timeoutMs),
};

export { ApiError };
