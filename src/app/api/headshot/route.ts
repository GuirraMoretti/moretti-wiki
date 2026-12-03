import { NextResponse } from "next/server";
import { getSiteProfile } from "@/lib/content/repository";

export const revalidate = 60;

export async function GET() {
  const profile = await getSiteProfile();

  if (!profile.headshotUrl) {
    return new NextResponse("Headshot not uploaded yet.", { status: 404 });
  }

  try {
    const upstream = await fetch(profile.headshotUrl, {
      next: { revalidate: 60 },
    });

    if (!upstream.ok) {
      return new NextResponse("Headshot unavailable.", { status: 502 });
    }

    const contentType =
      upstream.headers.get("content-type") || "image/jpeg";
    const buffer = await upstream.arrayBuffer();

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=86400",
      },
    });
  } catch {
    return new NextResponse("Failed to load headshot.", { status: 502 });
  }
}
