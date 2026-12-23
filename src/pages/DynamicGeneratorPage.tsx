import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AuthLoading } from "../components/layout/AuthLoading";
import { GeneratorLayout } from "../components/layout/GeneratorLayout";
import { CustomizePanel } from "../components/qr/CustomizePanel";
import { FolderSelect } from "../components/qr/FolderSelect";
import { QRDownloadActions } from "../components/qr/QRDownloadActions";
import { QRPreview } from "../components/qr/QRPreview";
import type { QRMotif, StyledQRExportHandle } from "../components/qr/StyledQRCode";
import { Button } from "../components/ui/Button";
import { FieldError, Input } from "../components/ui/Input";
import { Pill } from "../components/ui/Primitives";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { glyphOnWhiteTile } from "../lib/qr-color";
import { builtinLogoDataUrl } from "../lib/qr-logos";
import { motifInner } from "../lib/qr-motifs";
import { isValidHttpUrl } from "../lib/qr-encode";
import { resolveEyeArt, type QREyeArt } from "../lib/qr-art";
import { customizationKey, isLogoActive } from "../lib/qr-style";
import { errorMessage } from "../services/api";
import { useAuth } from "../services/auth";
import { createQr, listLinks, shortUrl, toQrDesign, uploadQrLogo } from "../services/dynamic-store";
import { createFolder, listFolders, type QRFolder } from "../services/folders";
import type { DynamicLink, QRCustomization } from "../types";
import { DEFAULT_QR_CUSTOMIZATION } from "../types";

export function DynamicGeneratorPage() {
  const { user, loading } = useAuth();
  const [links, setLinks] = useState<DynamicLink[]>([]);
  const [name, setName] = useState("");
  const [destination, setDestination] = useState("");
  const [folders, setFolders] = useState<QRFolder[]>([]);
  const [folderId, setFolderId] = useState<string | null>(null);
  const [formError, setFormError] = useState("");
  const [createdFlash, setCreatedFlash] = useState(false);
  const [custom, setCustom] = useState<QRCustomization>(DEFAULT_QR_CUSTOMIZATION);
  const qrApiRef = useRef<StyledQRExportHandle | null>(null);

  const refresh = async () => {
    const [nextLinks, nextFolders] = await Promise.all([listLinks(), listFolders()]);
    setLinks(nextLinks.items);
    setFolders(nextFolders);
  };

  useEffect(() => {
    if (user) void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const activeTarget = useMemo(() => links[0], [links]);

  // The printed QR encodes the backend short link, so retargeting the
  // destination in My QRs moves every printed code without reprinting.
  const previewValue = activeTarget ? activeTarget.resolverUrl : destination.trim();

  // Resolved center logo (built-in tile, uploaded tile, or none).
  const logoImage = useMemo(() => {
    if (custom.logoType === "builtin" && custom.builtinLogo) {
      return builtinLogoDataUrl(custom.builtinLogo, glyphOnWhiteTile(custom.foregroundColor));
    }
    if (custom.logoType === "upload") return custom.uploadedLogo;
    return null;
  }, [custom.logoType, custom.builtinLogo, custom.uploadedLogo, custom.foregroundColor]);

  // Designer motif + hand-drawn eye artwork (null = engine rendering).
  const motif = useMemo<QRMotif | null>(() => {
    const inner = motifInner(custom.moduleMotif);
    return inner ? { inner, color: custom.foregroundColor, gradient: custom.fgGradient } : null;
  }, [custom.moduleMotif, custom.foregroundColor, custom.fgGradient]);
  const eyes = useMemo<QREyeArt | null>(() => resolveEyeArt(custom), [custom]);

  const previewSig = previewValue + destination + (activeTarget?.id ?? "new") + customizationKey(custom, logoImage);
  const { value: settled, debouncing } = useDebouncedValue(previewSig, 550);
  // Orb spins a 1s beat on every change, matching the static studio.
  const [showcaseThinking, setShowcaseThinking] = useState(false);
  const sigRef = useRef(previewSig);
  useEffect(() => {
    if (sigRef.current === previewSig) return;
    sigRef.current = previewSig;
    setShowcaseThinking(true);
    const t = window.setTimeout(() => setShowcaseThinking(false), 1000);
    return () => window.clearTimeout(t);
  }, [previewSig]);
  const thinking = debouncing || previewSig !== settled || showcaseThinking;

  const createLink = async () => {
    const cleanName = name.trim();
    if (!cleanName || cleanName.length > 100)
      return setFormError("Name is required and must be 1–100 characters.");
    if (!isValidHttpUrl(destination))
      return setFormError("Destination must start with http:// or https://");
    setFormError("");
    try {
      await createQr({
        name: cleanName,
        destination: destination.trim(),
        folderId,
        design: toQrDesign(custom),
      });
      setName("");
      setDestination("");
      setCreatedFlash(true);
      window.setTimeout(() => setCreatedFlash(false), 2200);
      await refresh();
    } catch (error) {
      setFormError(errorMessage(error));
    }
  };

  const createFolderHere = async (name: string): Promise<string | null> => {
    try {
      const folder = await createFolder(name);
      setFolders((prev) => [...prev, folder]);
      return folder.id;
    } catch (error) {
      setFormError(errorMessage(error));
      return null;
    }
  };

  if (loading) return <AuthLoading />;

  if (!user) {
    return (
      <GeneratorLayout
        title="Dynamic links need an account"
        lede="Dynamic codes point at a short link you can retarget after printing. Sign in to create and manage them."
        sidebar={
          <div>
            <h2 className="text-[15px] font-bold">Preview</h2>
            <div className="mt-3"><QRPreview value="" customization={DEFAULT_QR_CUSTOMIZATION} logoImage={null} motif={null} eyes={null} thinking={false} qrApiRef={qrApiRef} emptyHint="Sign in to preview your dynamic QR" /></div>
          </div>
        }
      >
        <div className="rounded-md border border-hairline bg-canvas-soft p-6 text-center">
          <Pill tone="accent">Sign-in required</Pill>
          <p className="mx-auto mt-3 max-w-[380px] text-[14px] text-muted">Static QR works without an account. Dynamic adds editing + analytics.</p>
          <div className="mt-5 flex justify-center gap-2">
            <Link to="/signin"><Button variant="accent">Sign in</Button></Link>
            <Link to="/create/static"><Button variant="secondary">Use static instead</Button></Link>
          </div>
        </div>
      </GeneratorLayout>
    );
  }

  return (
    <GeneratorLayout
      title="Editable links with scan counts"
      lede="Give each link a destination, print its QR, and update the URL in My QRs whenever you need a fresh export."
      sidebar={
        <div>
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-bold tracking-tight">Live preview</h2>
            <span className="flex items-center gap-2 text-[12px] font-semibold text-muted">
              <span className="relative flex h-1.5 w-1.5">
                {thinking ? (
                  <>
                    <span className="absolute h-full w-full animate-ping rounded-full bg-accent opacity-60" />
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                  </>
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                )}
              </span>
              {thinking ? "Thinking…" : "Ready"}
            </span>
          </div>
          <div className="mt-3">
            <QRPreview value={previewValue} customization={custom} logoImage={logoImage} motif={motif} eyes={eyes} thinking={thinking} qrApiRef={qrApiRef} />
          </div>
          <p className="mt-3 break-all rounded-md bg-canvas-soft p-3 text-[13px] font-medium">
            {shortUrl(activeTarget?.slug ?? "link")}
          </p>
          <div className="mt-3">
            <QRDownloadActions value={previewValue} qrApiRef={qrApiRef} filenameBase={`inoqr-dynamic-${activeTarget?.slug ?? "link"}`} />
          </div>
        </div>
      }
    >
      {/* CREATE */}
      <h2 className="text-[15px] font-bold tracking-tight">New dynamic link</h2>
      <p className="field-hint">The backend generates the short link (slug) when the QR is created.</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor="d-name">Name</label>
          <Input
            id="d-name"
            value={name}
            maxLength={100}
            onChange={(e) => setName(e.target.value)}
            placeholder="Spring menu"
          />
          <p className="field-hint">Required, 1–100 characters. Must be unique in this folder or at the root.</p>
        </div>
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor="d-dest">Destination URL</label>
          <Input id="d-dest" value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="https://example.com/…" />
          <p className="field-hint">The QR encodes the short link; the backend redirects scans to this destination, so you can retarget it later without reprinting.</p>
        </div>
        <div>
          <label className="field-label" htmlFor="d-folder">Folder</label>
          <FolderSelect
            id="d-folder"
            folders={folders}
            value={folderId}
            onChange={setFolderId}
            allowCreate
            onCreate={createFolderHere}
          />
          <p className="field-hint">Optional — links can live at the root.</p>
        </div>
      </div>
      <FieldError message={formError || undefined} />
      <div className="mt-4">
        <AnimatePresence mode="wait" initial={false}>
          {createdFlash ? (
            <motion.div
              key="created"
              initial={{ opacity: 0, y: 6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.97 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              <Button variant="accent" icon={<Check size={16} />} disabled>
                Dynamic QR created
              </Button>
            </motion.div>
          ) : (
            <motion.div
              key="create"
              initial={{ opacity: 0, y: 6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.97 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              <Button variant="accent" onClick={createLink}>Create dynamic link</Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* CUSTOMIZE */}
      <div className="mt-8 border-t border-hairline pt-6">
        <h2 className="text-[15px] font-bold tracking-tight">Customize</h2>
        <p className="field-hint">Design applies to the preview and every export.</p>
        <div className="mt-4">
          <CustomizePanel
            value={custom}
            onChange={(patch) => setCustom((c) => ({ ...c, ...patch }))}
            onReset={() => setCustom({ ...DEFAULT_QR_CUSTOMIZATION })}
            ecBumped={isLogoActive(custom, logoImage) && custom.errorCorrection !== "H"}
            onUploadLogo={uploadQrLogo}
          />
        </div>
      </div>

    </GeneratorLayout>
  );
}
