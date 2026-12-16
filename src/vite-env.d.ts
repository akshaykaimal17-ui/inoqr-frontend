/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** FastAPI backend origin, no trailing slash. */
  readonly VITE_API_BASE_URL?: string;
  /** Optional origin/host for short links (serves GET /r/{slug}/). */
  readonly VITE_RESOLVER_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
