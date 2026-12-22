import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { apiFetch, apiUrl, isForbidden, isUnauthorized } from "./api";

/** Maps the backend `UserResponse` (`docs/AUTH.md`) to the UI's user shape. */
interface BackendUser {
  name: string;
  email: string;
  image_url: string | null;
  provider: "google" | "github" | string;
}

export interface User {
  name: string;
  email: string;
  avatar: string;
  imageUrl: string | null;
  provider: string;
}

interface AuthCtx {
  user: User | null;
  /** True until the initial `GET /me/` bootstrap finishes. */
  loading: boolean;
  signInWithGoogle: () => void;
  signInWithGitHub: () => void;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
  refresh: () => Promise<void>;
}

const Ctx = createContext<AuthCtx | null>(null);

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

function toUser(profile: BackendUser): User {
  return {
    name: profile.name,
    email: profile.email,
    imageUrl: profile.image_url,
    avatar: initials(profile.name),
    provider: profile.provider,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const profile = await apiFetch<BackendUser>("/api/v1/auth/me/");
      setUser(toUser(profile));
    } catch (error) {
      // A missing/invalid session simply means "signed out" — never an app error.
      if (!isUnauthorized(error)) console.warn("Could not load current user", error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    // A stalled /auth/me/ request (e.g. after returning from OAuth with the
    // backend unavailable) must never leave the whole app on its loading
    // spinner. Treat it as "no session" after a short grace period.
    const fallback = window.setTimeout(() => setLoading(false), 6000);
    return () => window.clearTimeout(fallback);
  }, [refresh]);

  const signIn = useCallback((provider: "google" | "github") => {
    // Signing in always lands on the home page, wherever the user started.
    const target = `/api/v1/auth/login/${provider}/?return_to=${encodeURIComponent("/")}`;
    // Full-page navigation: the backend sets the session cookie and redirects back.
    window.location.assign(apiUrl(target));
  }, []);

  const signInWithGoogle = useCallback(() => signIn("google"), [signIn]);
  const signInWithGitHub = useCallback(() => signIn("github"), [signIn]);

  const signOut = useCallback(async () => {
    try {
      // Backend now answers 200 { message } — no manual redirect handling.
      await apiFetch("/api/v1/auth/logout/", { method: "POST" });
    } catch (error) {
      // A CSRF/origin failure is reported to the caller; all other failures
      // simply mean the local session should be dropped.
      const forbidden = isForbidden(error);
      setUser(null);
      if (forbidden) throw error;
      return;
    }
    setUser(null);
  }, []);

  const deleteAccount = useCallback(async () => {
    try {
      await apiFetch("/api/v1/auth/account/", { method: "DELETE" });
    } catch (error) {
      const forbidden = isForbidden(error);
      setUser(null);
      if (forbidden) throw error;
      return;
    }
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      signInWithGoogle,
      signInWithGitHub,
      signOut,
      deleteAccount,
      refresh,
    }),
    [user, loading, signInWithGoogle, signInWithGitHub, signOut, deleteAccount, refresh],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth(): AuthCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
