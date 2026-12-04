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
