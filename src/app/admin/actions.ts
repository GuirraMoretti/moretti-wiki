"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getSiteUrl } from "@/lib/seo";
import {
  buildOAuthCallbackUrl,
  getAdminOAuthProvider,
  resolveRequestOrigin,
} from "@/lib/supabase/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface LoginActionState {
  error: string | null;
}

export async function signInWithOAuthAdmin(
  _prevState: LoginActionState,
  _formData: FormData
): Promise<LoginActionState> {
  void _prevState;
  void _formData;

  if (!isSupabaseConfigured()) {
    return {
      error:
        "Supabase environment variables are not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    };
  }

  const provider = getAdminOAuthProvider();
  const origin = resolveRequestOrigin(await headers(), getSiteUrl());
  const redirectTo = buildOAuthCallbackUrl(origin);

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo,
    },
  });

  if (error || !data?.url) {
    return {
      error: "Unable to start sign-in. Please verify OAuth provider configuration.",
    };
  }

  redirect(data.url);
}

export async function signOutAdmin() {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}
