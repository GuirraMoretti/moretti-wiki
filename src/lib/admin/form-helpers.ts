import type { LocalizedString } from "@/lib/content/types";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
]);

const IMAGE_MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};

export function getSafeImageExtension(mimeType: string): string {
  return IMAGE_MIME_TO_EXT[mimeType.toLowerCase()] ?? "jpg";
}

/**
 * Allows only safe http(s) URLs, mailto links, or site-relative paths starting with "/".
 * Rejects dangerous protocols such as javascript:, data:, or vbscript:.
 */
export function sanitizeSafeUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === "https:" ||
      parsed.protocol === "http:" ||
      parsed.protocol === "mailto:"
    ) {
      return trimmed;
    }
  } catch {
    return null;
  }

  return null;
}

export function parseLocalizedField(
  formData: FormData,
  prefix: string
): LocalizedString {
  const en = String(formData.get(`${prefix}_en`) ?? "").trim();
  const pt = String(formData.get(`${prefix}_pt`) ?? "").trim();
  const es = String(formData.get(`${prefix}_es`) ?? "").trim();

  const result: LocalizedString = { en };
  if (pt) result.pt = pt;
  if (es) result.es = es;
  return result;
}

export function parseOptionalLocalizedField(
  formData: FormData,
  prefix: string
): LocalizedString | null {
  const parsed = parseLocalizedField(formData, prefix);
  if (!parsed.en && !parsed.pt && !parsed.es) {
    return null;
  }
  return parsed;
}

export function parseTechStack(raw: string): string[] {
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function reorderList<T>(
  items: readonly T[],
  fromIndex: number,
  toIndex: number
): T[] {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= items.length ||
    toIndex >= items.length
  ) {
    return [...items];
  }
  const next = [...items];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function validateUploadFile(
  file: { name: string; size: number; type: string },
  kind: "image" | "pdf"
): { ok: true } | { ok: false; error: string } {
  if (kind === "image") {
    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type.toLowerCase())) {
      return {
        ok: false,
        error: "Image must be a JPEG, PNG, WebP, AVIF, or GIF file.",
      };
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return { ok: false, error: "Headshot image must be 5 MB or smaller." };
    }
    return { ok: true };
  }

  const isPdf =
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (!isPdf) {
    return { ok: false, error: "CV file must be a PDF document." };
  }
  if (file.size > MAX_PDF_BYTES) {
    return { ok: false, error: "CV PDF must be 10 MB or smaller." };
  }
  return { ok: true };
}
