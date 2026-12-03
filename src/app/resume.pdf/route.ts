import { NextResponse } from "next/server";
import { getSiteProfile } from "@/lib/content/repository";

export const revalidate = 60;

export async function GET() {
  const profile = await getSiteProfile();

  if (!profile.cvPdfUrl) {
    return new NextResponse("CV PDF not uploaded yet.", { status: 404 });
  }

  try {
    const upstream = await fetch(profile.cvPdfUrl, {
      next: { revalidate: 60 },
    });

    if (!upstream.ok) {
      return new NextResponse("CV PDF unavailable.", { status: 502 });
    }

    const buffer = await upstream.arrayBuffer();

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'inline; filename="Guilherme-Lima-Moretti-CV.pdf"',
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=86400",
      },
    });
  } catch {
    return new NextResponse("Failed to load CV PDF.", { status: 502 });
  }
}
