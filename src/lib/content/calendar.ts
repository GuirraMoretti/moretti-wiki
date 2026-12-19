import type { SiteProfile } from "@/lib/content/types";

/**
 * Resolves the external scheduling URL that the `/agenda` shortcut should
 * redirect to: the calendar link configured in the admin profile, and nothing
 * else. Returns null when it is unset, blank, malformed or not https, so an
 * unsafe stored value never turns into an open redirect.
 */
export function resolveCalendarRedirectUrl(
  profile: Pick<SiteProfile, "calendarUrl">
): string | null {
  const candidate = profile.calendarUrl?.trim();
  if (!candidate) return null;

  try {
    const url = new URL(candidate);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}
