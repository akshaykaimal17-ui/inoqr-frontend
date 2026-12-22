import { Link } from "react-router-dom";
import { Logo } from "../ui/Logo";

/** Quiet footer for the studios, dashboard and other in-app pages. */
export function MinimalFooter() {
  return (
    <footer className="border-t border-hairline bg-canvas">
      <div className="shell flex flex-col items-center justify-between gap-3 py-6 text-[12px] text-faint sm:flex-row">
        <div className="flex items-center gap-2.5">
          <Link to="/" aria-label="INOQR home" className="shrink-0">
            <Logo compact />
          </Link>
          <span className="text-[13px] font-bold tracking-tight text-ink">INOQR</span>
          <span>© 2026</span>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          <Link className="transition-colors hover:text-ink" to="/create/static">Static QR</Link>
          <Link className="transition-colors hover:text-ink" to="/create/dynamic">Dynamic QR</Link>
          <Link className="transition-colors hover:text-ink" to="/contributors">Contributors</Link>
          <Link className="transition-colors hover:text-ink" to="/privacy">Privacy</Link>
          <Link className="transition-colors hover:text-ink" to="/terms">Terms</Link>
          <Link className="transition-colors hover:text-ink" to="/cookies">Cookie Policy</Link>
        </nav>
      </div>
    </footer>
  );
}
