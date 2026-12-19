import { NextResponse } from "next/server";
import { getSiteProfile } from "@/lib/content/repository";
import { resolveCalendarRedirectUrl } from "@/lib/content/calendar";

export const revalidate = 60;

// Short, shareable shortcut: /agenda → the calendar link set in the admin.
export async function GET() {
  const profile = await getSiteProfile();
  const target = resolveCalendarRedirectUrl(profile);

  if (!target) {
    return new NextResponse("Calendar link not configured.", { status: 404 });
  }

  return NextResponse.redirect(target, 307);
}
