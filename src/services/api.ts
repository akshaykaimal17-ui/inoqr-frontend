/**
 * Thin fetch wrapper for the InoQR backend.
 *
 * The backend authenticates with an HttpOnly session cookie issued by the
 * OAuth callback, so every request must be sent with `credentials: "include"`.
 * Mutating requests also require the browser Origin/Referer to match the
 * backend's `FRONTEND_URL`, otherwise the API answers 403 FORBIDDEN.
 * Errors use the standard shape documented in `inoqr-backend/docs/README.md`:
 *
 *   { "error": { "code": "STRING_CODE", "message": "...", "details": {...} } }
 */

const RAW_BASE = import.meta.env.VITE_API_BASE_URL;
if (!RAW_BASE) {
  throw new Error("VITE_API_BASE_URL is required. Set it in .env (see .env.example).");
}

/** API origin from `.env`, without a trailing slash. */
export const API_BASE_URL = RAW_BASE.replace(/\/+$/, "");

/**
 * Frontend homepage URL used as the initial template link in QR generators.
 * Uses `VITE_FRONTEND_URL` when configured (e.g. production), otherwise the
 * browser's current origin (local IP + port in dev). Never invents slugs.
 */
export function frontendHomeUrl(): string {
  const configured = import.meta.env.VITE_FRONTEND_URL;
  if (configured && typeof configured === "string" && configured.trim()) {
    return configured.trim().replace(/\/+$/, "") + "/";
  }
  if (typeof window !== "undefined" && window.location.origin) {
    return window.location.origin + "/";
  }
  return "http://localhost:5173/";
}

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

/** True when the backend rejected the request's Origin/Referer (CSRF). */
export function isForbidden(error: unknown): boolean {
  return error instanceof ApiError && (error.status === 403 || error.code === "FORBIDDEN");
}

/** True when the requested resource no longer exists. */
export function isNotFound(error: unknown): boolean {
  return error instanceof ApiError && (error.status === 404 || error.code === "NOT_FOUND");
}

/** True for a duplicate QR/folder name in the same scope. */
export function isConflict(error: unknown): boolean {
  return error instanceof ApiError && (error.status === 409 || error.code === "CONFLICT");
}

/** True for field-level validation failures and oversized uploads (413). */
export function isValidationError(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    (error.status === 422 || error.status === 413 || error.code === "VALIDATION_ERROR")
  );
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
  const isFormBody =
    typeof FormData !== "undefined" && options.body instanceof FormData;
  if (options.body !== undefined && !isFormBody && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  // Bound every request so a stalled backend never leaves the UI loading forever.
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 15000);
  if (options.signal) {
    if (options.signal.aborted) controller.abort();
    else options.signal.addEventListener("abort", () => controller.abort(), { once: true });
  }

  let response: Response;
  try {
    response = await fetch(apiUrl(path), {
      ...options,
      headers,
      credentials: "include",
      signal: controller.signal,
    });
  } catch {
    if (controller.signal.aborted && !options.signal?.aborted) {
      throw new ApiError(0, "TIMEOUT", "The request timed out. Please try again.");
    }
    throw new ApiError(
      0,
      "NETWORK_ERROR",
      "Could not reach the InoQR server. Check your connection and try again.",
    );
  } finally {
    window.clearTimeout(timer);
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
  // The backend always returns a human-readable `error.message` in its
  // standard error envelope — surface it verbatim instead of replacing it.
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
}
