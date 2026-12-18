import { NextResponse } from "next/server";
import { getSiteProfile } from "@/lib/content/repository";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { resolveTrustedStorageUrl } from "@/lib/supabase/assets";

export const revalidate = 60;

export async function GET() {
  const env = getSupabaseEnv();
  if (!env) {
    return new NextResponse("Storage not configured.", { status: 404 });
  }

  const profile = await getSiteProfile();
  const trustedUrl = resolveTrustedStorageUrl(profile.cvPdfUrl, env.url);

  if (!trustedUrl) {
    return new NextResponse("CV PDF not uploaded yet.", { status: 404 });
  }

  try {
    const upstream = await fetch(trustedUrl, {
      next: { revalidate: 60 },
      redirect: "error",
    });

    if (!upstream.ok || !upstream.body) {
      return new NextResponse("CV PDF unavailable.", { status: 502 });
    }

    const rawContentType = (upstream.headers.get("content-type") || "")
      .split(";")[0]
      .trim()
      .toLowerCase();

    if (rawContentType !== "application/pdf") {
      return new NextResponse("Invalid CV media type.", { status: 502 });
    }

    return new NextResponse(upstream.body, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'inline; filename="Guilherme-Lima-Moretti-CV.pdf"',
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy":
          "default-src 'none'; frame-ancestors 'self'; object-src 'self'",
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=86400",
      },
    });
  } catch {
    return new NextResponse("Failed to load CV PDF.", { status: 502 });
  }
}
