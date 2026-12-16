/**
 * Thin fetch wrapper for the InoQR backend.
 *
 * The backend authenticates with an HttpOnly session cookie
 * (`__Host-inoqr_session_id`) issued by the OAuth callback, so every request
 * must be sent with `credentials: "include"`. Errors use the standard shape
 * documented in the backend `docs/README.md`:
 *
 *   { "error": { "code": "STRING_CODE", "message": "...", "details": {...} } }
 */

const RAW_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

/** API origin, without a trailing slash (e.g. `http://localhost:8000`). */
export const API_BASE_URL = RAW_BASE.replace(/\/+$/, "");

/** Absolute URL for a backend path (paths must start with `/`). */
export function apiUrl(path: string): string {
  return `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: Record<string, string>;

  constructor(
    status: number,
    code: string,
    message: string,
    details?: Record<string, string>,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

/** True when the request failed because there is no valid session. */
export function isUnauthorized(error: unknown): boolean {
  return error instanceof ApiError && (error.status === 401 || error.code === "UNAUTHORIZED");
}

interface BackendError {
  error?: {
    code?: string;
    message?: string;
    details?: Record<string, string> | null;
  };
}

/**
 * Perform an authenticated JSON request against the backend.
 * `204 No Content` resolves to `undefined`.
 */
export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(apiUrl(path), {
      ...options,
      headers,
      credentials: "include",
    });
  } catch {
    throw new ApiError(
      0,
      "NETWORK_ERROR",
      "Could not reach the InoQR server. Check your connection and try again.",
    );
  }

  if (response.status === 204) return undefined as T;

  const text = await response.text();
  let payload: unknown = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    const body = (payload ?? {}) as BackendError;
    const detail = body.error ?? {};
    throw new ApiError(
      response.status,
      detail.code ?? "HTTP_ERROR",
      detail.message ?? response.statusText ?? "Request failed",
      detail.details ?? undefined,
    );
  }

  return payload as T;
}

/** Human-readable message for any error surfaced to the UI. */
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
}
