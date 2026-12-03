import { describe, expect, it } from "vitest";
import {
  MAX_IMAGE_BYTES,
  MAX_PDF_BYTES,
  parseLocalizedField,
  parseOptionalLocalizedField,
  parseTechStack,
  slugify,
  validateUploadFile,
} from "./form-helpers";

describe("admin form helpers", () => {
  it("parses localized form fields and omits blank PT/ES translations", () => {
    const fd = new FormData();
    fd.set("title_en", "  Hello World  ");
    fd.set("title_pt", "Olá Mundo");
    fd.set("title_es", "   ");

    expect(parseLocalizedField(fd, "title")).toEqual({
      en: "Hello World",
      pt: "Olá Mundo",
    });

    const emptyFd = new FormData();
    expect(parseOptionalLocalizedField(emptyFd, "badge")).toBeNull();
  });

  it("parses comma-separated tech stacks cleanly", () => {
    expect(parseTechStack("Next.js, TypeScript, , Supabase ")).toEqual([
      "Next.js",
      "TypeScript",
      "Supabase",
    ]);
  });

  it("slugifies accented and spaced titles into URL-safe slugs", () => {
    expect(slugify("Estruturação de Product Ops & IA!")).toBe(
      "estruturacao-de-product-ops-ia"
    );
  });

  it("validates headshot image and CV PDF uploads against type and size limits", () => {
    expect(
      validateUploadFile(
        { name: "photo.jpg", size: 500_000, type: "image/jpeg" },
        "image"
      )
    ).toEqual({ ok: true });

    expect(
      validateUploadFile(
        { name: "doc.txt", size: 100, type: "text/plain" },
        "image"
      ).ok
    ).toBe(false);

    expect(
      validateUploadFile(
        { name: "huge.png", size: MAX_IMAGE_BYTES + 1, type: "image/png" },
        "image"
      ).ok
    ).toBe(false);

    expect(
      validateUploadFile(
        { name: "cv.pdf", size: 1_000_000, type: "application/pdf" },
        "pdf"
      )
    ).toEqual({ ok: true });

    expect(
      validateUploadFile(
        { name: "huge.pdf", size: MAX_PDF_BYTES + 1, type: "application/pdf" },
        "pdf"
      ).ok
    ).toBe(false);
  });
});
