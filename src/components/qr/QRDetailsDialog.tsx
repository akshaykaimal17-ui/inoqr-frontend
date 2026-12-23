import { BarChart3, Pencil, X } from "lucide-react";
import { useEffect, useMemo } from "react";
import { resolveEyeArt, type QREyeArt } from "../../lib/qr-art";
import { glyphOnWhiteTile } from "../../lib/qr-color";
import { builtinLogoDataUrl } from "../../lib/qr-logos";
import { motifInner } from "../../lib/qr-motifs";
import { buildStyledQR } from "../../lib/qr-style";
import { shortUrl } from "../../services/dynamic-store";
import type { DynamicLink, QRCustomization } from "../../types";
import { DEFAULT_QR_CUSTOMIZATION } from "../../types";
import { Button } from "../ui/Button";
import { StyledQRCode, type QRMotif } from "./StyledQRCode";

function fmtDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

/** Basic QR details with preview and quick actions (no design controls). */
export function QRDetailsDialog({
  link,
  onClose,
  onEdit,
  onAnalytics,
}: {
  link: DynamicLink;
  onClose: () => void;
  onEdit: () => void;
  onAnalytics: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const custom: QRCustomization = link.custom ?? DEFAULT_QR_CUSTOMIZATION;
  const logoImage = useMemo(() => {
    if (custom.logoType === "builtin" && custom.builtinLogo) {
      return builtinLogoDataUrl(custom.builtinLogo, glyphOnWhiteTile(custom.foregroundColor));
    }
    if (custom.logoType === "upload") return custom.uploadedLogo;
    return null;
  }, [custom.logoType, custom.builtinLogo, custom.uploadedLogo, custom.foregroundColor]);
  const motif: QRMotif | null = useMemo(() => {
    const inner = motifInner(custom.moduleMotif);
    return inner ? { inner, color: custom.foregroundColor, gradient: custom.fgGradient } : null;
  }, [custom.moduleMotif, custom.foregroundColor, custom.fgGradient]);
  const eyes: QREyeArt | null = useMemo(() => resolveEyeArt(custom), [custom]);
  const resolver = link.resolverUrl || shortUrl(link.slug);
  const options = useMemo(
    () => buildStyledQR(resolver, custom, logoImage, 180).options,
    [resolver, custom, logoImage],
  );

  return (
    <div
      className="fixed inset-0 z-40 flex items-start justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
      onMouseDown={onClose}
    >
      <div
        className="my-6 w-full max-w-[640px] rounded-xl border border-hairline bg-canvas p-6 shadow-card"
        onMouseDown={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="qr-details-title"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="mono-label text-[11px] font-medium text-faint">QR details</p>
            <h2 id="qr-details-title" className="mt-1 font-display text-[26px] font-normal leading-tight text-ink">
              {link.name}
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close QR details"
            className="grid h-9 w-9 place-items-center rounded-full text-faint transition-colors hover:bg-canvas-soft hover:text-ink"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-[200px_minmax(0,1fr)]">
          <div className="mx-auto w-full max-w-[200px] rounded-lg bg-white p-4 shadow-card ring-1 ring-black/5 dark:ring-white/25">
            <StyledQRCode value={resolver} options={options} motif={motif} eyes={eyes} />
          </div>
          <dl className="space-y-3 text-[13px]">
            <div>
              <dt className="field-label !mb-0.5">Destination URL</dt>
              <dd className="break-all text-ink">{link.destination}</dd>
            </div>
            <div>
              <dt className="field-label !mb-0.5">Resolver URL</dt>
              <dd className="break-all text-muted">{resolver}</dd>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <dt className="field-label !mb-0.5">Created</dt>
                <dd className="text-muted">{fmtDate(link.createdAt)}</dd>
              </div>
              <div>
                <dt className="field-label !mb-0.5">Scans</dt>
                <dd className="text-muted">{link.scans}</dd>
              </div>
            </div>
          </dl>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-2 border-t border-hairline pt-4">
          <Button variant="ghost" onClick={onClose}>Close</Button>
          <Button variant="outline" icon={<BarChart3 size={15} />} onClick={onAnalytics}>
            Analytics
          </Button>
          <Button variant="accent" icon={<Pencil size={15} />} onClick={onEdit}>
            Edit
          </Button>
        </div>
      </div>
    </div>
  );
}
