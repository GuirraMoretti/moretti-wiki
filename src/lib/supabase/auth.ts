import { isSupabaseConfigured } from "./env";
import { createSupabaseServerClient } from "./server";

export type AdminSessionResult =
  | { status: "unconfigured" }
  | { status: "unauthenticated" }
  | { status: "authorized"; email: string };

interface MinimalAuthClient {
  auth: {
    getUser: () => Promise<{ data: { user: { email?: string | null } | null } }>;
  };
}

export async function resolveAdminSession(
  client: MinimalAuthClient | null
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

  return { status: "authorized", email: user.email.toLowerCase() };
}

export async function getAdminSession(): Promise<AdminSessionResult> {
  if (!isSupabaseConfigured()) {
    return { status: "unconfigured" };
  }

  const supabase = await createSupabaseServerClient();
  return resolveAdminSession(supabase as unknown as MinimalAuthClient);
}
