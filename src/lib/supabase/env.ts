export interface SupabaseEnv {
  url: string;
  anonKey: string;
}

export function getSupabaseEnv(
  env: Record<string, string | undefined> = process.env
): SupabaseEnv | null {
  const url = env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!url || !anonKey) {
    return null;
  }

  return { url, anonKey };
}

export function isSupabaseConfigured(
  env: Record<string, string | undefined> = process.env
): boolean {
  return getSupabaseEnv(env) !== null;
}
