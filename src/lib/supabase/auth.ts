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

  const allowedEmails = getAllowedAdminEmails(env);
  if (allowedEmails.length > 0 && !allowedEmails.includes(email)) {
    return false;
  }

  // If app_metadata.role is explicitly present, require it to be "admin".
  const role = user?.app_metadata?.role;
  if (role !== undefined && role !== null && role !== "admin") {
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
