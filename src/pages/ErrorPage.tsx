import { AlertTriangle, ArrowLeft, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";

interface ErrorCopy {
  label: string;
  title: string;
  description: string;
  signIn?: boolean;
  retry?: boolean;
}

const ERROR_COPY: Record<string, ErrorCopy> = {
  // Query-string errors redirected by the backend OAuth / resolver endpoints.
  AUTHENTICATION_FAILED: {
    label: "401 · authentication_failed",
    title: "Sign-in didn't complete.",
    description: "The login was cancelled or could not be verified. Please try again.",
    signIn: true,
  },
  SERVER_ERROR: {
    label: "500 · server_error",
    title: "Something broke on our side.",
    description: "The sign-in service had a problem. Please try again shortly.",
    retry: true,
  },
  QR_NOT_FOUND: {
    label: "404 · qr_not_found",
    title: "QR doesn't exist.",
    description: "The QR code may have been deleted, or the link is mistyped.",
  },
  // Standard backend error codes (inoqr-backend/docs/README.md).
  UNAUTHORIZED: {
    label: "401 · UNAUTHORIZED",
    title: "Your session has expired.",
    description: "Sign in again to continue managing your QR codes.",
    signIn: true,
  },
  FORBIDDEN: {
    label: "403 · FORBIDDEN",
    title: "Request blocked.",
    description: "The server rejected this request's origin. Open INOQR from the configured frontend URL (FRONTEND_URL) and reload.",
    retry: true,
  },
  NOT_FOUND: {
    label: "404 · NOT_FOUND",
    title: "We couldn't find that.",
    description: "The resource doesn't exist or belongs to another account.",
  },
  METHOD_NOT_ALLOWED: {
    label: "405 · METHOD_NOT_ALLOWED",
    title: "Unsupported request.",
    description: "This action isn't allowed for that resource.",
    retry: true,
  },
  CONFLICT: {
    label: "409 · CONFLICT",
    title: "That name is already taken.",
    description: "A QR code or folder with this name already exists in this scope. Choose a different name.",
  },
  VALIDATION_ERROR: {
    label: "422 · VALIDATION_ERROR",
    title: "Invalid request.",
    description: "Check the fields you entered and try again.",
  },
  INTERNAL_SERVER_ERROR: {
    label: "500 · INTERNAL_SERVER_ERROR",
    title: "Something broke on our side.",
    description: "An unexpected server error occurred. Please try again shortly.",
    retry: true,
  },
  NETWORK_ERROR: {
    label: "Network error",
    title: "Can't reach the server.",
    description: "Check your connection and that the backend is running, then try again.",
    retry: true,
  },
};

function normalize(code: string): string {
  return code.trim().toUpperCase().replace(/[\s-]+/g, "_");
}

/** Full-page display for backend error codes and `?error=` query redirects. */
export function ErrorPage({
  code,
  message,
  onRetry,
}: {
  code: string;
  message?: string;
  onRetry?: () => void;
}) {
  const key = normalize(code);
  const copy: ErrorCopy = ERROR_COPY[key] ?? {
    label: code || "Error",
    title: "Something went wrong.",
    description: message || "An unexpected error occurred. Please try again.",
    retry: true,
  };

  const retry = () => {
    if (onRetry) onRetry();
    else window.location.reload();
  };

  return (
    <div className="shell grid place-items-center py-20">
      <div className="max-w-[500px] text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-red-500/15 text-red-600 dark:text-red-400">
          <AlertTriangle size={22} />
        </span>
        <p className="mono-label mt-5 text-[11px] font-medium text-faint">{copy.label}</p>
        <h1 className="mt-3 font-display text-[38px] font-normal leading-[1.0] tracking-tight text-ink">
          {copy.title}
        </h1>
        <p className="mt-3 text-[14px] leading-relaxed text-muted">
          {message && key !== "FORBIDDEN" ? message : copy.description}
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-2">
          <Link
            to="/"
            className="h-btn inline-flex items-center gap-2 rounded-md bg-ink px-5 text-[14px] font-semibold text-canvas"
          >
            <ArrowLeft size={15} /> Back home
          </Link>
          {copy.signIn && (
            <Link
              to="/signin"
              className="h-btn inline-flex items-center rounded-md bg-accent px-5 text-[14px] font-semibold text-white"
            >
              Sign in
            </Link>
          )}
          {copy.retry && (
            <button
              type="button"
              onClick={retry}
              className="h-btn inline-flex items-center gap-2 rounded-md bg-field px-5 text-[14px] font-semibold text-ink"
            >
              <RefreshCw size={15} /> Try again
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
