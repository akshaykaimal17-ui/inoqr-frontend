/** Full-screen loading state used only by protected pages while /me/ resolves. */
export function AuthLoading() {
  return (
    <div className="grid min-h-[60vh] place-items-center text-ink">
      <div className="flex flex-col items-center gap-3">
        <span className="h-6 w-6 animate-spin rounded-full border-2 border-accent border-t-transparent" aria-hidden />
        <p className="text-[13px] font-medium text-muted">Loading INOQR…</p>
      </div>
    </div>
  );
}
