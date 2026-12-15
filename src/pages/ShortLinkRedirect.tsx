import { useEffect, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { loadLinks } from "../services/dynamic-store";

/**
 * Resolves inoqr.app/r/<slug> from the links saved in this browser.
 * This makes the short link printed on dynamic QR codes live, so changing a
 * destination in My QRs changes where the same printed code goes.
 */
export function ShortLinkRedirect() {
  const { slug } = useParams();
  const link = useMemo(
    () => loadLinks().find((l) => l.slug === slug && l.active),
    [slug],
  );

  useEffect(() => {
    if (link && /^https?:\/\//i.test(link.destination)) {
      window.location.replace(link.destination);
    }
  }, [link]);

  if (!link || !/^https?:\/\//i.test(link.destination)) {
    return (
      <div className="mx-auto max-w-[560px] px-4 py-20 text-center">
        <p className="mono-label text-[11px] font-medium text-faint">Short link</p>
        <h1 className="mt-2 font-display text-[34px] text-ink">Link not available</h1>
        <p className="mt-3 text-[14px] leading-relaxed text-muted">
          This short link isn’t stored in this browser. Dynamic redirects need the link to be
          served by a hosted redirect service to work on other devices.
        </p>
        <Link to="/" className="mt-6 inline-flex text-[14px] font-semibold text-accent hover:underline">
          Back to INOQR
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[560px] px-4 py-20 text-center">
      <p className="mono-label text-[11px] font-medium text-faint">Redirecting…</p>
      <h1 className="mt-2 font-display text-[30px] text-ink">Taking you to the destination</h1>
    </div>
  );
}
