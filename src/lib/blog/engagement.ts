import type { Locale } from "@/lib/i18n/config";

export const VOTER_COOKIE_NAME = "moretti_voter_id";
export const MAX_AUTHOR_NAME_LENGTH = 80;
export const MIN_COMMENT_LENGTH = 2;
export const MAX_COMMENT_LENGTH = 2000;
export const MAX_SLUG_LENGTH = 200;

const SLUG_RE = /^[a-z0-9][a-z0-9-]*$/i;
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface PublicBlogComment {
  id: string;
  entrySlug: string;
  authorName: string;
  body: string;
  createdAt: string;
}

export interface AdminBlogComment extends PublicBlogComment {
  status: "approved" | "pending";
}

export interface ReactionSummary {
  count: number;
  liked: boolean;
  configured: boolean;
}

export type CommentValidationResult =
  | { ok: true; honeypot: true }
  | { ok: true; honeypot: false; authorName: string; body: string }
  | {
      ok: false;
      code:
        | "invalid_name"
        | "name_too_long"
        | "comment_too_short"
        | "comment_too_long";
      error: string;
    };

export function validateBlogSlug(rawSlug: string): string | null {
  const slug = rawSlug.trim();
  if (!slug || slug.length > MAX_SLUG_LENGTH || !SLUG_RE.test(slug)) {
    return null;
  }
  return slug;
}

function stripUnsafeControlChars(value: string, preserveNewlines: boolean): string {
  // Remove NUL and ASCII control chars except tab/newline when allowed.
  const pattern = preserveNewlines
    ? /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g
    : /[\u0000-\u001F\u007F]/g;
  return value.replace(pattern, "");
}

export function validateCommentInput(input: {
  authorName?: unknown;
  body?: unknown;
  website?: unknown;
}): CommentValidationResult {
  const honeypot =
    typeof input.website === "string" ? input.website.trim() : "";
  if (honeypot.length > 0) {
    return { ok: true, honeypot: true };
  }

  const rawName =
    typeof input.authorName === "string"
      ? stripUnsafeControlChars(input.authorName, false).trim()
      : "";
  const rawBody =
    typeof input.body === "string"
      ? stripUnsafeControlChars(input.body, true).replace(/\r\n/g, "\n").trim()
      : "";

  if (rawName.length < 1) {
    return {
      ok: false,
      code: "invalid_name",
      error: "Please enter your name.",
    };
  }
  if (rawName.length > MAX_AUTHOR_NAME_LENGTH) {
    return {
      ok: false,
      code: "name_too_long",
      error: `Name must be ${MAX_AUTHOR_NAME_LENGTH} characters or fewer.`,
    };
  }
  if (rawBody.length < MIN_COMMENT_LENGTH) {
    return {
      ok: false,
      code: "comment_too_short",
      error: `Comment must be at least ${MIN_COMMENT_LENGTH} characters.`,
    };
  }
  if (rawBody.length > MAX_COMMENT_LENGTH) {
    return {
      ok: false,
      code: "comment_too_long",
      error: `Comment must be ${MAX_COMMENT_LENGTH} characters or fewer.`,
    };
  }

  return {
    ok: true,
    honeypot: false,
    authorName: rawName,
    body: rawBody,
  };
}

export function isValidVoterCookie(value: string | undefined): value is string {
  return typeof value === "string" && UUID_RE.test(value.trim());
}

export function extractClientIp(
  headers: Pick<Headers, "get">,
  options?: { trustCfConnectingIp?: boolean }
): string {
  // On Vercel, x-vercel-forwarded-for and x-real-ip are overwritten by the edge
  // proxy and cannot be spoofed by clients. Only trust cf-connecting-ip when
  // explicitly running behind Cloudflare to prevent header-spoofing rate-limit bypasses.
  if (options?.trustCfConnectingIp) {
    const cfIp = headers.get("cf-connecting-ip")?.trim();
    if (cfIp) return cfIp;
  }

  const vercelForwarded = headers.get("x-vercel-forwarded-for");
  if (vercelForwarded) {
    const firstHop = vercelForwarded.split(",")[0]?.trim();
    if (firstHop) return firstHop;
  }

  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const firstHop = forwarded.split(",")[0]?.trim();
    if (firstHop) return firstHop;
  }

  return "unknown";
}

/**
 * Blocks cross-site state-changing browser requests (CSRF / cross-origin
 * reaction inflation) using Fetch Metadata (`Sec-Fetch-Site`) and `Origin` vs `Host`.
 */
export function isCrossSiteRequest(headers: Pick<Headers, "get">): boolean {
  const fetchSite = headers.get("sec-fetch-site")?.trim().toLowerCase();
  if (fetchSite === "cross-site") {
    return true;
  }

  const origin = headers.get("origin")?.trim();
  if (!origin) {
    return false;
  }

  const expectedHost = (
    headers.get("x-forwarded-host") ??
    headers.get("host") ??
    ""
  )
    .split(",")[0]
    ?.trim()
    .toLowerCase();

  if (!expectedHost) {
    return true;
  }

  try {
    const originHost = new URL(origin).host.toLowerCase();
    return originHost !== expectedHost;
  } catch {
    return true;
  }
}

const LOCALE_TAGS: Record<Locale, string> = {
  en: "en-US",
  pt: "pt-BR",
  es: "es-ES",
};

export function formatCommentDate(isoDate: string, locale: Locale): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  try {
    return new Intl.DateTimeFormat(LOCALE_TAGS[locale], {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(parsed);
  } catch {
    return isoDate.slice(0, 10);
  }
}
