import { isSupabaseConfigured } from "./env";
import { createSupabaseServerClient } from "./server";

export type AdminSessionResult =
  | { status: "unconfigured" }
  | { status: "unauthenticated" }
  | { status: "unauthorized"; email: string }
  | { status: "authorized"; email: string };

export interface MinimalAuthUser {
  email?: string | null;
  app_metadata?: Record<string, unknown> | null;
}

interface MinimalAuthClient {
  auth: {
    getUser: () => Promise<{ data: { user: MinimalAuthUser | null } }>;
  };
}

export type AdminOAuthProvider = "google" | "github";

export function getAdminOAuthProvider(
  env: Record<string, string | undefined> = process.env
): AdminOAuthProvider {
  const raw = env.ADMIN_OAUTH_PROVIDER?.trim().toLowerCase();
  if (raw === "google") return "google";
  return "github";
}

export function buildOAuthCallbackUrl(origin: string): string {
  return `${origin.replace(/\/+$/, "")}/admin/auth/callback`;
}

/**
 * Resolves the trusted request origin for OAuth redirectTo.
 * Validates host syntax and restricts hosts to trusted site/Vercel/local origins
 * to prevent Host/X-Forwarded-Host header poisoning.
 */
export function resolveRequestOrigin(
  headerStore: { get(name: string): string | null },
  fallbackSiteUrl: string,
  env: Record<string, string | undefined> = process.env
): string {
  const normalizedFallback = fallbackSiteUrl.replace(/\/+$/, "");
  const allowedHosts = new Set<string>();

  try {
    allowedHosts.add(new URL(normalizedFallback).host.toLowerCase());
  } catch {
    // ignore malformed fallback
  }

  for (const candidate of [env.VERCEL_URL, env.VERCEL_BRANCH_URL]) {
    const trimmed = candidate?.trim();
    if (!trimmed) continue;
    try {
      const parsed = new URL(
        trimmed.includes("://") ? trimmed : `https://${trimmed}`
      );
      allowedHosts.add(parsed.host.toLowerCase());
    } catch {
      // ignore invalid env host
    }
  }

  const rawHost = (
    headerStore.get("x-forwarded-host") ??
    headerStore.get("host") ??
    ""
  )
    .split(",")[0]
    .trim();

  if (rawHost && /^[a-zA-Z0-9.-]+(:\d{1,5})?$/.test(rawHost)) {
    const lowerHost = rawHost.toLowerCase();
    const isLocalHost =
      lowerHost === "localhost" ||
      lowerHost.startsWith("localhost:") ||
      lowerHost === "127.0.0.1" ||
      lowerHost.startsWith("127.0.0.1:");

    const isTrustedHost =
      allowedHosts.has(lowerHost) ||
      (isLocalHost && env.NODE_ENV !== "production");

    if (isTrustedHost) {
      const rawProto = (headerStore.get("x-forwarded-proto") ?? "")
        .split(",")[0]
        .trim()
        .toLowerCase();
      const proto =
        rawProto === "http" || rawProto === "https"
          ? rawProto
          : isLocalHost
            ? "http"
            : "https";
      return `${proto}://${rawHost}`;
    }
  }

  return normalizedFallback;
}

export function getAllowedAdminEmails(
  env: Record<string, string | undefined> = process.env
): string[] {
  const raw = env.ADMIN_EMAILS?.trim();
  if (!raw) return [];
  return raw
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function isAuthorizedAdminUser(
  user: MinimalAuthUser | null | undefined,
  env: Record<string, string | undefined> = process.env
): boolean {
  const email = user?.email?.trim().toLowerCase();
  if (!email) return false;

  // Fail closed: require server-controlled app_metadata.role === "admin",
  // matching PostgreSQL RLS public.is_admin() in supabase/schema.sql.
  if (user?.app_metadata?.role !== "admin") {
    return false;
  }

  const allowedEmails = getAllowedAdminEmails(env);
  if (allowedEmails.length > 0 && !allowedEmails.includes(email)) {
    return false;
  }

  return true;
}

export async function resolveAdminSession(
  client: MinimalAuthClient | null,
  env: Record<string, string | undefined> = process.env
): Promise<AdminSessionResult> {
  if (!client) {
    return { status: "unconfigured" };
  }

  const {
    data: { user },
  } = await client.auth.getUser();

  if (!user || !user.email) {
    return { status: "unauthenticated" };
  }

  const normalizedEmail = user.email.trim().toLowerCase();
  if (!isAuthorizedAdminUser(user, env)) {
    return { status: "unauthorized", email: normalizedEmail };
  }

  return { status: "authorized", email: normalizedEmail };
}

export async function getAdminSession(): Promise<AdminSessionResult> {
  if (!isSupabaseConfigured()) {
    return { status: "unconfigured" };
  }

  const supabase = await createSupabaseServerClient();
  return resolveAdminSession(supabase as unknown as MinimalAuthClient);
}

export interface OAuthCallbackClient {
  auth: {
    exchangeCodeForSession: (code: string) => Promise<{
      data: { user: MinimalAuthUser | null };
      error: { message: string } | null;
    }>;
    signOut: () => Promise<{ error: unknown }>;
  };
}

/**
 * Pure, testable OAuth callback decision logic.
 * Returns the relative admin path to redirect to.
 */
export async function resolveOAuthCallbackRedirect(
  searchParams: URLSearchParams,
  client: OAuthCallbackClient | null,
  env: Record<string, string | undefined> = process.env
): Promise<string> {
  if (!client) {
    return "/admin/login";
  }

  const oauthError = searchParams.get("error");
  if (oauthError) {
    return "/admin/login?error=oauth_denied";
  }

  const code = searchParams.get("code")?.trim();
  if (!code) {
    return "/admin/login?error=oauth_failed";
  }

  const { data, error } = await client.auth.exchangeCodeForSession(code);
  if (error || !data?.user) {
    return "/admin/login?error=oauth_failed";
  }

  if (!isAuthorizedAdminUser(data.user, env)) {
    await client.auth.signOut();
    return "/admin/login?error=unauthorized";
  }

  return "/admin";
}
