import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { apiUrl } from "../services/api";
import { shortUrl } from "../services/dynamic-store";

/**
 * Thin client-side bridge to the backend resolver (`GET /r/{slug}/`).
 * The backend looks up the slug, records an anonymous scan and issues the
 * 302 to the current destination. Unknown slugs redirect back to the
 * frontend with `?error=qr_not_found`.
 */
export function ShortLinkRedirect() {
  const { slug } = useParams();

  useEffect(() => {
    if (!slug) return;
    window.location.replace(apiUrl(`/r/${encodeURIComponent(slug)}/`));
  }, [slug]);

  return (
    <div className="mx-auto max-w-[560px] px-4 py-20 text-center">
      <p className="mono-label text-[11px] font-medium text-faint">Short link</p>
      <h1 className="mt-2 font-display text-[30px] text-ink">Redirecting…</h1>
      <p className="mt-3 break-all text-[13px] text-muted">
        {shortUrl(slug ?? "")}
      </p>
      <Link to="/" className="mt-6 inline-flex text-[14px] font-semibold text-accent hover:underline">
        Back to INOQR
      </Link>
    </div>
  );
}
