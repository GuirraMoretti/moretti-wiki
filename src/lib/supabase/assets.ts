const STORAGE_MARKER = "/storage/v1/object/public/site-assets/";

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

  if (
    trimmed.startsWith("/") ||
    /^(https?:\/\/|blob:|data:image\/)/i.test(trimmed)
  ) {
    return trimmed;
  }

  return `/api/assets/${trimmed.replace(/^\/+/, "")}`;
}

/**
 * Resolves a stored asset URL or bucket-relative path strictly to the configured
 * Supabase project's public `site-assets` bucket URL, preventing SSRF to arbitrary hosts.
 */
export function resolveTrustedStorageUrl(
  raw: string | null | undefined,
  supabaseUrl: string
): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const base = supabaseUrl.replace(/\/+$/, "");
  const expectedPrefix = `${base}${STORAGE_MARKER}`;

  let rawPath: string | null = null;
  if (trimmed.startsWith(expectedPrefix)) {
    rawPath = trimmed.slice(expectedPrefix.length);
  } else if (trimmed.startsWith("/api/assets/")) {
    rawPath = trimmed.slice("/api/assets/".length);
  } else if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) && !trimmed.startsWith("/")) {
    rawPath = trimmed;
  } else {
    return null;
  }

  const safeSegments = rawPath
    .split("/")
    .map((seg) => seg.trim())
    .filter((seg) => seg && seg !== "." && seg !== ".." && !seg.includes("\\"));

  if (safeSegments.length === 0) return null;

  const encodedPath = safeSegments
    .map((seg) => encodeURIComponent(decodeURIComponent(seg)))
    .join("/");

  return `${expectedPrefix}${encodedPath}`;
}
