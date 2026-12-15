import type {
  QRCustomization,
  QREyeBorderStyle,
  QREyeCenterStyle,
  QRModuleStyle,
} from "../types";
import { PATTERN_STYLES } from "./qr-style-registry";

export interface QRGeometry {
  id: string;
  name: string;
  /** null = use an engine module style; otherwise a motif id. */
  motif: string | null;
  moduleStyle: QRModuleStyle;
  eyeBorderStyle: QREyeBorderStyle;
  eyeCenterStyle: QREyeCenterStyle;
}

/**
 * Geometry presets derived from the single style registry. Finders keep their
 * square footprint so every option stays decodable.
 */
export const QR_GEOMETRIES: QRGeometry[] = PATTERN_STYLES.filter((s) => s.geometry).map((s) => ({
  id: s.id,
  name: s.name,
  motif: s.shape ? s.id : null,
  moduleStyle: s.moduleStyle,
  eyeBorderStyle: s.eyeBorderStyle,
  eyeCenterStyle: s.eyeCenterStyle,
}));

export function applyQRGeometry(geometry: QRGeometry): Partial<QRCustomization> {
  return {
    geometryId: geometry.id,
    moduleMotif: geometry.motif ?? "none",
    moduleStyle: geometry.moduleStyle,
    eyeBorderStyle: geometry.eyeBorderStyle,
    eyeCenterStyle: geometry.eyeCenterStyle,
    eyeBorderColor: "",
    eyeCenterColor: "",
  };
}
