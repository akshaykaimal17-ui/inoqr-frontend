import { ChevronRight } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

export interface ContextMenuItem {
  label: string;
  icon?: ReactNode;
  danger?: boolean;
  onClick?: () => void;
  /** Opens an indented submenu when clicked. */
  children?: ContextMenuItem[];
}

/** Lightweight right-click menu rendered at the pointer position. */
export function ContextMenu({
  x,
  y,
  items,
  onClose,
}: {
  x: number;
  y: number;
  items: ContextMenuItem[];
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [expanded, setExpanded] = useState<number | null>(null);

  useEffect(() => {
    const onDown = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) onClose();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const left = Math.max(8, Math.min(x, window.innerWidth - 228));
  const top = Math.max(8, Math.min(y, window.innerHeight - 40 - items.length * 38 - 140));

  const row = (item: ContextMenuItem, key: string, nested = false) => (
    <button
      key={key}
      type="button"
      role="menuitem"
      onClick={() => {
        if (item.children) {
          setExpanded((v) => (nested ? v : v === Number(key) ? null : Number(key)));
          return;
        }
        item.onClick?.();
        onClose();
      }}
      className={`flex w-full items-center gap-2 rounded-sm px-2.5 py-2 text-left text-[13px] transition-colors hover:bg-canvas-soft ${
        item.danger ? "text-red-600 dark:text-red-400" : "text-ink"
      } ${nested ? "pl-3" : ""}`}
    >
      {item.icon && <span className="shrink-0 text-faint">{item.icon}</span>}
      <span className="flex-1 truncate">{item.label}</span>
      {item.children && <ChevronRight size={13} className="shrink-0 text-faint" />}
    </button>
  );

  return (
    <div
      ref={ref}
      role="menu"
      className="fixed z-50 w-52 rounded-md border border-hairline bg-canvas p-1 shadow-card"
      style={{ left, top }}
    >
      {items.map((item, i) => (
        <div key={i}>
          {row(item, String(i))}
          {item.children && expanded === i && (
            <div className="ml-2 border-l border-hairline py-0.5 pl-1">
              {item.children.map((child, j) => row(child, `${i}-${j}`, true))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
