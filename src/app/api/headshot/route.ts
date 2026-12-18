import { NextResponse } from "next/server";
import { getSiteProfile } from "@/lib/content/repository";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { resolveTrustedStorageUrl } from "@/lib/supabase/assets";

export const revalidate = 60;

const ALLOWED_HEADSHOT_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
]);

export async function GET() {
  const env = getSupabaseEnv();
  if (!env) {
    return new NextResponse("Storage not configured.", { status: 404 });
  }

  const profile = await getSiteProfile();
  const trustedUrl = resolveTrustedStorageUrl(profile.headshotUrl, env.url);

  if (!trustedUrl) {
    return new NextResponse("Headshot not uploaded yet.", { status: 404 });
  }

  try {
    const upstream = await fetch(trustedUrl, {
      next: { revalidate: 60 },
      redirect: "error",
    });

    if (!upstream.ok || !upstream.body) {
      return new NextResponse("Headshot unavailable.", { status: 502 });
    }

    const rawContentType = (upstream.headers.get("content-type") || "")
      .split(";")[0]
      .trim()
      .toLowerCase();

    if (!ALLOWED_HEADSHOT_TYPES.has(rawContentType)) {
      return new NextResponse("Invalid headshot media type.", { status: 502 });
    }

    return new NextResponse(upstream.body, {
      status: 200,
      headers: {
        "Content-Type": rawContentType,
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; sandbox",
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=86400",
      },
    });
  } catch {
    return new NextResponse("Failed to load headshot.", { status: 502 });
  }
}
