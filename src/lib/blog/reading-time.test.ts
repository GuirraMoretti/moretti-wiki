import { describe, expect, it } from "vitest";
import {
  estimateReadingTimeMinutes,
  formatBlogDate,
  safeBlogImageSrc,
  safeBlogUrlTransform,
  slugifyHeadingText,
} from "./reading-time";

describe("blog reading-time, date & URL security helpers", () => {
  it("estimates reading time with 1 minute minimum floor", () => {
    expect(estimateReadingTimeMinutes("")).toBe(1);
    expect(estimateReadingTimeMinutes("Short paragraph.")).toBe(1);
    const words450 = Array.from({ length: 450 }, () => "word").join(" ");
    expect(estimateReadingTimeMinutes(words450)).toBe(3);
  });

  it("formats full ISO dates and YYYY-MM strings cleanly", () => {
    expect(formatBlogDate("2026-12-18", "en")).toBe("December 18, 2026");
    expect(formatBlogDate("2026-12", "en")).toBe("December 2026");
    expect(formatBlogDate("2026", "en")).toBe("2026");
  });

  it("allows safe links, rewrites Supabase Storage URLs, and blocks XSS/unsafe schemes", () => {
    expect(safeBlogUrlTransform("https://example.com/post")).toBe(
      "https://example.com/post"
    );
    expect(safeBlogUrlTransform("mailto:gui@example.com")).toBe(
      "mailto:gui@example.com"
    );
    expect(safeBlogUrlTransform("#section-1")).toBe("#section-1");
    expect(safeBlogUrlTransform("/en/research")).toBe("/en/research");
    expect(
      safeBlogUrlTransform(
        "https://abc.supabase.co/storage/v1/object/public/site-assets/entries/diag.png"
      )
    ).toBe("/api/assets/entries/diag.png");

    // Blocked schemes & protocol-relative URLs
    expect(safeBlogUrlTransform("javascript:alert(1)")).toBe("");
    expect(safeBlogUrlTransform("data:text/html,<script>alert(1)</script>")).toBe("");
    expect(safeBlogUrlTransform("vbscript:msgbox(1)")).toBe("");
    expect(safeBlogUrlTransform("//evil.example.com")).toBe("");
    expect(safeBlogUrlTransform("/\\evil.example.com")).toBe("");
  });

  it("validates image sources and rejects SVG data URIs and protocol-relative URLs", () => {
    expect(safeBlogImageSrc("/api/assets/entries/cover.jpg")).toBe(
      "/api/assets/entries/cover.jpg"
    );
    expect(
      safeBlogImageSrc(
        "https://abc.supabase.co/storage/v1/object/public/site-assets/entries/img.webp"
      )
    ).toBe("/api/assets/entries/img.webp");
    expect(safeBlogImageSrc("data:image/svg+xml,<svg onload=alert(1)>")).toBeNull();
    expect(safeBlogImageSrc("//evil.example.com/x.png")).toBeNull();
    expect(safeBlogImageSrc("javascript:alert(1)")).toBeNull();
    expect(safeBlogImageSrc("")).toBeNull();
  });

  it("generates normalized ASCII anchor slugs from headings", () => {
    expect(slugifyHeadingText("Ação & Avaliação: RAG 2.0")).toBe(
      "acao-avaliacao-rag-20"
    );
  });
});
