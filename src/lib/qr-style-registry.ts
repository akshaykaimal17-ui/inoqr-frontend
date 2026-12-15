import type {
  QREyeBorderStyle,
  QREyeCenterStyle,
  QRModuleStyle,
} from "../types";

/**
 * Single drop-in registry for QR pattern styles.
 *
 * To add a style, append one object here — nothing else needs to change.
 * `shape` is the inner SVG markup for one 24×24 module cell (no fill set),
 * or null to use the engine's `moduleStyle`. Styles with `geometry: true`
 * also appear as complete module + finder presets in the Geometry grid.
 *
 * Shapes are always stamped onto the real encoded matrix; finders keep their
 * square footprint, so every style stays scannable.
 */
export interface PatternStyle {
  id: string;
  name: string;
  hint: string;
  shape: string | null;
  moduleStyle: QRModuleStyle;
  eyeBorderStyle: QREyeBorderStyle;
  eyeCenterStyle: QREyeCenterStyle;
  geometry: boolean;
}

export const PATTERN_STYLES: PatternStyle[] = [
  // ── Geometry presets (module + finder eyes together) ─────────────────────
  {
    id: "dot-matrix",
    name: "Dot Matrix",
    hint: "Circular modules",
    shape: `<circle cx="12" cy="12" r="10"/>`,
    moduleStyle: "square",
    eyeBorderStyle: "square",
    eyeCenterStyle: "dot",
    geometry: true,
  },
  {
    id: "soft-blocks",
    name: "Soft Blocks",
    hint: "Rounded-square modules",
    shape: null,
    moduleStyle: "rounded",
    eyeBorderStyle: "square",
    eyeCenterStyle: "round",
    geometry: true,
  },
  {
    id: "diamond-grid",
    name: "Diamond Grid",
    hint: "Diamond modules",
    shape: `<path d="M12 1L23 12L12 23L1 12Z"/>`,
    moduleStyle: "square",
    eyeBorderStyle: "square",
    eyeCenterStyle: "diamond",
    geometry: true,
  },
  {
    id: "hexa",
    name: "Hexa",
    hint: "Hexagonal modules",
    shape: `<polygon points="18,12 14.5,18.2 5.5,18.2 2,12 5.5,5.8 14.5,5.8"/>`,
    moduleStyle: "square",
    eyeBorderStyle: "square",
    eyeCenterStyle: "diamond",
    geometry: true,
  },
  {
    id: "star-pixels",
    name: "Star Pixels",
    hint: "Octagonal star modules",
    shape: `<polygon points="8,2 16,2 22,8 22,16 16,22 8,22 2,16 2,8"/>`,
    moduleStyle: "square",
    eyeBorderStyle: "square",
    eyeCenterStyle: "round",
    geometry: true,
  },
  {
    id: "pill-code",
    name: "Pill Code",
    hint: "Vertical pill modules",
    shape: `<rect x="7" y="1" width="10" height="22" rx="5"/>`,
    moduleStyle: "square",
    eyeBorderStyle: "square",
    eyeCenterStyle: "dot",
    geometry: true,
  },
  {
    id: "micro-pixel",
    name: "Micro Pixel",
    hint: "Classic square modules",
    shape: null,
    moduleStyle: "square",
    eyeBorderStyle: "square",
    eyeCenterStyle: "square",
    geometry: true,
  },
  {
    id: "triad",
    name: "Triad",
    hint: "Triangular modules",
    shape: `<path d="M12 2L22 21H2Z"/>`,
    moduleStyle: "square",
    eyeBorderStyle: "square",
    eyeCenterStyle: "diamond",
    geometry: true,
  },
  {
    id: "crosspoint",
    name: "Crosspoint",
    hint: "Cross modules",
    shape: `<path d="M9 1H15V9H23V15H15V23H9V15H1V9H9Z"/>`,
    moduleStyle: "square",
    eyeBorderStyle: "square",
    eyeCenterStyle: "dot",
    geometry: true,
  },
  {
    id: "cutline",
    name: "Cutline",
    hint: "Chamfered modules",
    shape: `<path d="M3 1H21V19L19 21H1V3Z"/>`,
    moduleStyle: "square",
    eyeBorderStyle: "square",
    eyeCenterStyle: "square",
    geometry: true,
  },

  // ── Designer styles from the supplied style.svg … style5.svg ────────────
  {
    id: "bubbles",
    name: "Bubbles",
    hint: "Scattered round dots (style.svg)",
    shape: `<circle cx="12" cy="12" r="10.5"/>`,
    moduleStyle: "square",
    eyeBorderStyle: "square",
    eyeCenterStyle: "square",
    geometry: true,
  },
  {
    id: "stardust",
    name: "Stardust",
    hint: "Five-point stars (style2.svg)",
    shape: `<g transform="translate(12 12) scale(2.75) translate(-20 -44)"><path d="M20 40 21.24 42.64 24 43.06 22 45.11 22.47 48 20 46.64 17.53 48 18 45.11 16 43.06 18.76 42.64Z"/></g>`,
    moduleStyle: "square",
    eyeBorderStyle: "square",
    eyeCenterStyle: "square",
    geometry: true,
  },
  {
    id: "gem",
    name: "Gem",
    hint: "Four-point diamonds (style3.svg)",
    shape: `<g transform="translate(12 12) scale(2.75) translate(-19.17 -21.17)"><path d="M19.17 17.17l4 4-4 4-4-4 4-4Z"/></g>`,
    moduleStyle: "square",
    eyeBorderStyle: "square",
    eyeCenterStyle: "square",
    geometry: true,
  },
  {
    id: "maze",
    name: "Maze",
    hint: "Maze turns from style4.svg, one clean corner per module",
    shape: `<path d="M5 19V5h14v14M5 12h14" fill="none" stroke-width="5" stroke-linejoin="miter"/>`,
    moduleStyle: "square",
    eyeBorderStyle: "square",
    eyeCenterStyle: "square",
    geometry: true,
  },
  {
    id: "hearts",
    name: "Hearts",
    hint: "Heart modules (style5.svg)",
    shape: `<g transform="translate(12 12) scale(2.75) translate(-52 -26.05)"><path d="M52.01 25.08c2-1.97 3.98-.99 3.99.98.01 1.98-3.99 4.94-3.99 4.94S48 28.04 48 26.06 50 23.1 52.01 25.08z"/></g>`,
    moduleStyle: "square",
    eyeBorderStyle: "square",
    eyeCenterStyle: "square",
    geometry: true,
  },
];
