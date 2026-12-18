import { toPublicAssetUrl } from "@/lib/supabase/assets";

/**
 * Estimates article reading time in minutes (200 wpm, minimum 1 min).
 */
export function estimateReadingTimeMinutes(markdown: string): number {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_~|[\]()-]/g, " ")
    .trim();

  if (!plain) return 1;
  const words = plain.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

/**
 * Formats ISO-ish date strings ("2026-12-18" or "2026-12") into clean readable dates.
 */
export function formatBlogDate(dateStr: string, locale: string): string {
  const trimmed = dateStr.trim();
  const fullMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (fullMatch) {
    const dt = new Date(
      Date.UTC(Number(fullMatch[1]), Number(fullMatch[2]) - 1, Number(fullMatch[3]))
    );
    return new Intl.DateTimeFormat(locale === "pt" ? "pt-BR" : locale === "es" ? "es-ES" : "en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "UTC",
    }).format(dt);
  }

  const ymMatch = /^(\d{4})-(\d{2})$/.exec(trimmed);
  if (ymMatch) {
    const dt = new Date(
      Date.UTC(Number(ymMatch[1]), Number(ymMatch[2]) - 1, 1)
    );
    return new Intl.DateTimeFormat(locale === "pt" ? "pt-BR" : locale === "es" ? "es-ES" : "en-US", {
      year: "numeric",
      month: "long",
      timeZone: "UTC",
    }).format(dt);
  }

  return trimmed;
}

/**
 * Strict URL sanitizer passed to react-markdown's `urlTransform`.
 * Blocks javascript:, data:, vbscript:, and protocol-relative // URLs.
 * Rewrites Supabase public storage URLs to own-domain /api/assets/... proxy paths.
 */
export function safeBlogUrlTransform(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return "";

  if (trimmed.startsWith("#")) {
    return trimmed;
  }

  if (trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return "";
  }

  // Rewrite Supabase site-assets URLs cleanly
  if (trimmed.includes("/storage/v1/object/public/site-assets/")) {
    return toPublicAssetUrl(trimmed) ?? "";
  }

  if (trimmed.startsWith("/")) {
    return trimmed;
  }

  if (/^(https?:\/\/|mailto:)/i.test(trimmed)) {
    return trimmed;
  }

  return "";
}

/**
 * Validates and normalizes an image src for blog Markdown figures and covers.
 * Rejects SVG data URIs, javascript:, and protocol-relative URLs.
 */
export function safeBlogImageSrc(src: string | null | undefined): string | null {
  if (!src) return null;
  const trimmed = src.trim();
  if (!trimmed) return null;

  if (
    trimmed.startsWith("//") ||
    trimmed.startsWith("/\\") ||
    /^data:image\/svg\+xml/i.test(trimmed)
  ) {
    return null;
  }

  // Reject any explicit URI scheme other than http:// or https://
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) && !/^https?:\/\//i.test(trimmed)) {
    return null;
  }

  const normalized = toPublicAssetUrl(trimmed);
  if (!normalized) return null;

  if (
    normalized.startsWith("/api/assets/") ||
    (normalized.startsWith("/") && !normalized.startsWith("//")) ||
    /^https?:\/\//i.test(normalized)
  ) {
    return normalized;
  }

  return null;
}

/**
 * Generates a deterministic anchor slug from heading text.
 */
export function slugifyHeadingText(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}
