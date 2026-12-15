/**
 * Module motifs derived from the single style registry. Every motif is a
 * single fill shape in a 24×24 cell, stamped once per dark data module by the
 * renderer extension. Finders are never touched.
 *
 * Add a new motif in qr-style-registry.ts — this file needs no changes.
 */
import { PATTERN_STYLES } from "./qr-style-registry";

export interface ModuleMotif {
  id: string;
  name: string;
  hint: string;
  /** Inner SVG markup for a 24×24 cell. Shapes must not set their own fill. */
  inner: string;
}

export const MODULE_MOTIFS: ModuleMotif[] = PATTERN_STYLES.filter((s) => s.shape !== null).map(
  (s) => ({ id: s.id, name: s.name, hint: s.hint, inner: s.shape as string }),
);

export function motifInner(id: string | null): string | null {
  if (!id) return null;
  return MODULE_MOTIFS.find((m) => m.id === id)?.inner ?? null;
}
