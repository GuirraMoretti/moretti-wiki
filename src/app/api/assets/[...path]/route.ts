import { NextResponse } from "next/server";
import { getSupabaseEnv } from "@/lib/supabase/env";

export const revalidate = 60;

export async function GET(
  _request: Request,
  context: { params: Promise<{ path: string[] }> }
) {
  const env = getSupabaseEnv();
  if (!env) {
    return new NextResponse("Storage not configured.", { status: 404 });
  }

  const { path } = await context.params;
  const safeSegments = (path ?? []).filter(
    (seg) => seg && seg !== "." && seg !== ".." && !seg.includes("\\")
  );

  if (safeSegments.length === 0) {
    return new NextResponse("Asset not found.", { status: 404 });
  }

  const objectPath = safeSegments.map(encodeURIComponent).join("/");
  const upstreamUrl = `${env.url.replace(/\/+$/, "")}/storage/v1/object/public/site-assets/${objectPath}`;

  try {
    const upstream = await fetch(upstreamUrl, { next: { revalidate: 60 } });
    if (!upstream.ok) {
      return new NextResponse("Asset not found.", { status: 404 });
    }

    const contentType =
      upstream.headers.get("content-type") || "application/octet-stream";
    const buffer = await upstream.arrayBuffer();

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=86400",
      },
    });
  } catch {
    return new NextResponse("Failed to load asset.", { status: 502 });
  }
}
