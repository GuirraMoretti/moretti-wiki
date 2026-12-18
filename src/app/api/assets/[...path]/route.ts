import { NextResponse } from "next/server";
import { validateAssetProxySegments } from "@/lib/supabase/assets";
import { getSupabaseEnv } from "@/lib/supabase/env";

export const revalidate = 60;

const SAFE_INLINE_CONTENT_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
  "application/pdf",
]);

const NOT_FOUND_HEADERS = {
  "Cache-Control": "public, s-maxage=60",
};

export async function GET(
  _request: Request,
  context: { params: Promise<{ path: string[] }> }
) {
  const env = getSupabaseEnv();
  if (!env) {
    return new NextResponse("Storage not configured.", {
      status: 404,
      headers: NOT_FOUND_HEADERS,
    });
  }

  const { path } = await context.params;
  const safeSegments = validateAssetProxySegments(path);

  if (!safeSegments) {
    return new NextResponse("Asset not found.", {
      status: 404,
      headers: NOT_FOUND_HEADERS,
    });
  }

  const objectPath = safeSegments.map(encodeURIComponent).join("/");
  const upstreamUrl = `${env.url.replace(/\/+$/, "")}/storage/v1/object/public/site-assets/${objectPath}`;

  try {
    const upstream = await fetch(upstreamUrl, {
      next: { revalidate: 60 },
      redirect: "error",
    });
    if (!upstream.ok || !upstream.body) {
      return new NextResponse("Asset not found.", {
        status: 404,
        headers: NOT_FOUND_HEADERS,
      });
    }

    const rawContentType = (
      upstream.headers.get("content-type") || "application/octet-stream"
    )
      .split(";")[0]
      .trim()
      .toLowerCase();

    const isSafeInline = SAFE_INLINE_CONTENT_TYPES.has(rawContentType);
    const headers: Record<string, string> = {
      "Content-Type": isSafeInline
        ? rawContentType
        : "application/octet-stream",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=86400",
    };

    if (!isSafeInline) {
      headers["Content-Disposition"] = "attachment";
    }

    return new NextResponse(upstream.body, {
      status: 200,
      headers,
    });
  } catch {
    return new NextResponse("Failed to load asset.", { status: 502 });
  }
}
