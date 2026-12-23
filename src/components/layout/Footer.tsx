import { Link } from "react-router-dom";
import { Logo } from "../ui/Logo";
import { useAuth } from "../../services/auth";

export function Footer() {
  const { user } = useAuth();
  return (
    <footer className="border-t border-hairline bg-canvas">
      <div className="shell flex flex-col items-center py-12 text-center md:py-16">
        <Link to="/" aria-label="INOQR home" className="inline-block">
          <Logo large />
        </Link>
        <h2 className="mt-6 max-w-[520px] font-display text-[30px] font-normal leading-[1.05] tracking-tight text-ink md:text-[38px]">
          Your next QR starts here.
        </h2>
        <p className="mt-3 max-w-[440px] text-[14px] leading-relaxed text-muted">
          Create, customize and export codes without an account.
        </p>
        <Link
          to="/create/static"
          className="mt-6 inline-flex items-center rounded-full bg-accent px-5 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-accent-deep"
        >
          Create a QR
        </Link>

        <div className="mt-10 w-full border-t border-hairline pt-5">
          <nav aria-label="Footer" className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[13px] text-muted">
            <Link className="transition-colors hover:text-ink" to="/create/static">Static QR</Link>
            <Link className="transition-colors hover:text-ink" to="/create/dynamic">Dynamic QR</Link>
            <Link className="transition-colors hover:text-ink" to="/contributors">Contributors</Link>
            {user ? null : (
              <Link className="transition-colors hover:text-ink" to="/signin">Sign in</Link>
            )}
            <Link className="transition-colors hover:text-ink" to="/privacy">Privacy</Link>
            <Link className="transition-colors hover:text-ink" to="/terms">Terms</Link>
            <Link className="transition-colors hover:text-ink" to="/cookies">Cookies</Link>
          </nav>
          <p className="mt-4 text-[12px] text-faint">© 2026 INOQR. Powered by InovusLabs IEDC.</p>
        </div>
      </div>
    </footer>
  );
}
