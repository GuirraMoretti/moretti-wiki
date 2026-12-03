import type { LocalizedString } from "@/lib/content/types";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB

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
    if (!file.type.startsWith("image/")) {
      return { ok: false, error: "Headshot must be a valid image file." };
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
