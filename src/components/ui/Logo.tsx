// ─── INOQR Logo ─────────────────────────────────────────────
// The official SVG lockup lives at src/assets/inoqr-logo.svg. Its built-in
// wordmark is too small to read at navbar size, so the navbar pairs the mark
// with a real text wordmark via the `wordmark` prop.

import mark from "../../assets/inoqr-logo.svg";

export function Logo({
  compact = false,
  large = false,
  wordmark = false,
}: {
  compact?: boolean;
  large?: boolean;
  wordmark?: boolean;
}) {
  const imgH = large ? "h-32" : compact ? "h-10" : "h-12";
  const image = (
    <img
      src={mark}
      alt={wordmark ? "" : "INOQR"}
      draggable={false}
      className={`${imgH} w-auto object-contain`}
    />
  );

  if (!wordmark) return image;

  return (
    <span className="inline-flex items-center gap-2.5">
      {image}
      <span className="text-[22px] font-bold leading-none tracking-[-0.03em] text-ink">
        INOQR
      </span>
    </span>
  );
}
