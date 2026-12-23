import { Check, Copy, Download, FileCode2, Image as ImageIcon } from "lucide-react";
import { useState, type Ref } from "react";
import { copyText } from "../../lib/qr-export";
import type { StyledQRExportHandle } from "./StyledQRCode";

export function QRDownloadActions({
  value,
  filenameBase = "inoqr",
  qrApiRef,
}: {
  value: string;
  filenameBase?: string;
  qrApiRef: Ref<StyledQRExportHandle>;
}) {
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const disabled = !value.trim() || busy;

  const downloadBtn =
    "inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-black/10 bg-white px-3 text-[13px] font-semibold text-[#141414] transition-colors hover:bg-[#f0f0f0] disabled:cursor-not-allowed disabled:opacity-50";
  const copyBtn =
    "inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-hairline bg-transparent px-3 text-[13px] font-semibold text-ink transition-colors hover:bg-canvas-soft disabled:cursor-not-allowed disabled:opacity-50";

  const runExport = async (kind: "png" | "svg" | "transparent-png") => {
    const api =
      qrApiRef && typeof qrApiRef === "object" ? qrApiRef.current : null;
    if (!api || !value.trim()) return;
    setBusy(true);
    try {
      if (kind === "png") await api.downloadPNG(filenameBase);
      else if (kind === "svg") await api.downloadSVG(filenameBase);
      else await api.downloadTransparentPNG(filenameBase);
    } finally {
      setBusy(false);
    }
  };

  const onCopy = async () => {
    const ok = await copyText(value);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };

  return (
    <div className="grid grid-cols-2 gap-2">
      <button
        type="button"
        disabled={disabled}
        title="Download PNG"
        aria-label="Download PNG"
        onClick={() => void runExport("png")}
        className={downloadBtn}
      >
        <ImageIcon size={15} /> PNG
      </button>
      <button
        type="button"
        disabled={disabled}
        title="Download SVG"
        aria-label="Download SVG"
        onClick={() => void runExport("svg")}
        className={downloadBtn}
      >
        <FileCode2 size={15} /> SVG
      </button>
      <button
        type="button"
        disabled={disabled}
        title="Download transparent PNG"
        aria-label="Download transparent PNG"
        onClick={() => void runExport("transparent-png")}
        className={downloadBtn}
      >
        <Download size={15} /> Transparent PNG
      </button>
      <button
        type="button"
        disabled={disabled}
        onClick={onCopy}
        className={copyBtn}
      >
        {copied ? <Check size={15} /> : <Copy size={15} />}
        {copied ? "Copied" : "Copy data"}
      </button>
    </div>
  );
}
