const STORAGE_MARKER = "/storage/v1/object/public/site-assets/";

export const ALLOWED_ASSET_FOLDERS = new Set([
  "entries",
  "profile",
  "honors",
  "news",
  "publications",
  "projects",
  "signature",
]);

const SAFE_SEGMENT_RE = /^[a-zA-Z0-9._-]+$/;

/**
 * Validates raw catch-all path segments for `/api/assets/[...path]` fail-closed.
 * Returns normalized bucket-relative path segments or null if invalid.
 */
export function validateAssetProxySegments(
  segments: string[] | undefined
): string[] | null {
  if (!segments || segments.length < 2) return null;
  if (!ALLOWED_ASSET_FOLDERS.has(segments[0])) return null;

  for (const seg of segments) {
    if (
      !seg ||
      seg === "." ||
      seg === ".." ||
      seg.includes("/") ||
      seg.includes("\\") ||
      !SAFE_SEGMENT_RE.test(seg)
    ) {
      return null;
    }
  }

  return segments;
}

/**
 * Converts a stored Supabase Storage URL or bucket-relative path into an
 * own-domain proxy path (`/api/assets/...`) so raw *.supabase.co URLs are never exposed.
 */
export function toPublicAssetUrl(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const markerIdx = trimmed.indexOf(STORAGE_MARKER);
  if (markerIdx !== -1) {
    const objectPath = trimmed.slice(markerIdx + STORAGE_MARKER.length);
    return objectPath ? `/api/assets/${objectPath}` : null;
  }

  // Reject protocol-relative URLs and SVG data URIs
  if (trimmed.startsWith("//") || /^data:image\/svg\+xml/i.test(trimmed)) {
    return null;
  }

  if (
    trimmed.startsWith("/") ||
    /^(https?:\/\/|blob:|data:image\/(jpeg|jpg|png|webp|avif|gif)[;,])/i.test(
      trimmed
    )
  ) {
    return trimmed;
  }

  return `/api/assets/${trimmed.replace(/^\/+/, "")}`;
}

/**
 * Extracts a validated, bucket-relative `site-assets` object path from a stored
 * Supabase Storage URL, `/api/assets/...` path, or relative bucket path.
 * Decodes percent-encoding BEFORE dot-segment / separator checks to prevent
 * `%2e%2e` traversal and catches malformed `%` sequences safely.
 */
export function extractStorageObjectPath(
  raw: string | null | undefined,
  supabaseUrl?: string
): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  let rawPath: string | null = null;
  if (supabaseUrl) {
    const base = supabaseUrl.replace(/\/+$/, "");
    const expectedPrefix = `${base}${STORAGE_MARKER}`;
    if (trimmed.startsWith(expectedPrefix)) {
      rawPath = trimmed.slice(expectedPrefix.length);
    }
  } else {
    const markerIdx = trimmed.indexOf(STORAGE_MARKER);
    if (markerIdx !== -1) {
      rawPath = trimmed.slice(markerIdx + STORAGE_MARKER.length);
    }
  }

  if (rawPath === null) {
    if (trimmed.startsWith("/api/assets/")) {
      rawPath = trimmed.slice("/api/assets/".length);
    } else if (
      !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) &&
      !trimmed.startsWith("/")
    ) {
      rawPath = trimmed;
    } else {
      return null;
    }
  }

  const rawSegments = rawPath.split("/").filter((s) => s.length > 0);
  if (rawSegments.length === 0) return null;

  const decodedSegments: string[] = [];
  for (const rawSeg of rawSegments) {
    let decoded: string;
    try {
      decoded = decodeURIComponent(rawSeg).trim();
    } catch {
      return null;
    }

    if (
      !decoded ||
      decoded === "." ||
      decoded === ".." ||
      decoded.includes("/") ||
      decoded.includes("\\") ||
      /[\u0000-\u001f\u007f]/.test(decoded)
    ) {
      return null;
    }

    decodedSegments.push(decoded);
  }

  return decodedSegments.join("/");
}

/**
 * Resolves a stored asset URL or bucket-relative path strictly to the configured
 * Supabase project's public `site-assets` bucket URL, preventing SSRF and
 * path traversal outside `site-assets`.
 */
export function resolveTrustedStorageUrl(
  raw: string | null | undefined,
  supabaseUrl: string
): string | null {
  const objectPath = extractStorageObjectPath(raw, supabaseUrl);
  if (!objectPath) return null;

  const base = supabaseUrl.replace(/\/+$/, "");
  let baseUrl: URL;
  try {
    baseUrl = new URL(base);
  } catch {
    return null;
  }

  const encodedPath = objectPath
    .split("/")
    .map((seg) => encodeURIComponent(seg))
    .join("/");

  const candidate = `${base}${STORAGE_MARKER}${encodedPath}`;
  try {
    const parsed = new URL(candidate);
    if (
      parsed.origin !== baseUrl.origin ||
      !parsed.pathname.startsWith(STORAGE_MARKER)
    ) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}
