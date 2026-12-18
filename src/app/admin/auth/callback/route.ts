import { NextResponse, type NextRequest } from "next/server";
import {
  resolveOAuthCallbackRedirect,
  type OAuthCallbackClient,
} from "@/lib/supabase/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const client = isSupabaseConfigured()
    ? ((await createSupabaseServerClient()) as unknown as OAuthCallbackClient)
    : null;

  const targetPath = await resolveOAuthCallbackRedirect(
    request.nextUrl.searchParams,
    client
  );

  return NextResponse.redirect(new URL(targetPath, request.url));
}
