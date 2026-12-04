import { describe, expect, it } from "vitest";
import { buildPreviewEntry, getPreviewViewOptions } from "./preview-entry";

describe("buildPreviewEntry & getPreviewViewOptions (Story 13)", () => {
  it("falls back to 'Untitled Entry' when title_en is blank and preserves blob: preview URLs", () => {
    const fd = new FormData();
    fd.set("type", "milestone");
    fd.set("date", "2026-12");
    fd.set("show_in_news", "on");
    fd.set("published", "on");

    const entry = buildPreviewEntry(fd, "blob:http://localhost:3000/abc-123");
    expect(entry.title.en).toBe("Untitled Entry");
    expect(entry.imageUrl).toBe("blob:http://localhost:3000/abc-123");
    expect(entry.showInNews).toBe(true);
    expect(entry.published).toBe(true);
  });

  it("maps project metadata and exposes both Project Card and Recent News preview views when showInNews is true", () => {
    const fd = new FormData();
    fd.set("type", "project");
    fd.set("title_en", "LIA Voice AI");
    fd.set("title_pt", "LIA IA de Voz");
    fd.set("summary_en", "Real-time voice simulator");
    fd.set("meta_project_category_en", "AI Product");
    fd.set("meta_tech_stack", "Next.js, TypeScript, Gemini Live");
    fd.set("show_in_news", "on");
    fd.set("published", "on");

    const entry = buildPreviewEntry(fd, null);
    expect(entry.type).toBe("project");
    expect(entry.title).toEqual({ en: "LIA Voice AI", pt: "LIA IA de Voz" });
    expect(entry.metadata.techStack).toEqual([
      "Next.js",
      "TypeScript",
      "Gemini Live",
    ]);

    expect(getPreviewViewOptions(entry)).toEqual([
      { mode: "project", label: "Project Card" },
      { mode: "news", label: "Recent News" },
      { mode: "modal", label: "Story Modal" },
    ]);

    expect(getPreviewViewOptions({ ...entry, showInNews: false })).toEqual([
      { mode: "project", label: "Project Card" },
    ]);
  });

  it("maps research, note, honor, and certification preview view options accurately", () => {
    const researchFd = new FormData();
    researchFd.set("type", "research");
    researchFd.set("title_en", "Multi-Agent RAG");
    researchFd.set("meta_venue", "REIC / SBC 2026");
    researchFd.set("show_in_news", "on");
    const research = buildPreviewEntry(researchFd, null);
    expect(research.metadata.venue).toBe("REIC / SBC 2026");
    expect(getPreviewViewOptions(research).map((v) => v.mode)).toEqual([
      "research",
      "news",
      "modal",
    ]);

    const noteFd = new FormData();
    noteFd.set("type", "note");
    noteFd.set("title_en", "My Product Ops Note");
    noteFd.set("meta_topic_en", "Product Ops");
    const note = buildPreviewEntry(noteFd, null);
    expect(note.slug).toBe("my-product-ops-note");
    expect(getPreviewViewOptions(note).map((v) => v.mode)).toEqual(["note"]);
  });
});
