import { describe, expect, it } from "vitest";
import { buildEntryPayload } from "./entry-payload";
import {
  entryToCertification,
  entryToHonor,
  entryToNewsItem,
  entryToNote,
  entryToProject,
  entryToPublication,
  mapEntryRow,
} from "@/lib/supabase/mappers";

function makeFormData(entries: Record<string, string>): FormData {
  const fd = new FormData();
  for (const [k, v] of Object.entries(entries)) {
    fd.set(k, v);
  }
  return fd;
}

describe("buildEntryPayload", () => {
  it("builds a milestone payload with category and show_in_news", () => {
    const fd = makeFormData({
      type: "milestone",
      title_en: "Featured on UFC Informa",
      summary_en: "Interview about our IHC paper.",
      date: "2026-11",
      url: "https://ufc.br/informa",
      meta_category: "Press",
      show_in_news: "on",
      featured: "on",
      published: "on",
    });

    const result = buildEntryPayload(fd, "https://example.com/img.jpg");
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.payload.type).toBe("milestone");
    expect(result.payload.slug).toBeNull();
    expect(result.payload.show_in_news).toBe(true);
    expect(result.payload.featured).toBe(true);
    expect(result.payload.metadata).toEqual({ category: "Press" });
  });

  it("builds a research payload with venue, link_label, and badge", () => {
    const fd = makeFormData({
      type: "research",
      title_en: "Agentic Product Ops",
      summary_en: "Study on AI workflows.",
      date: "2026-10",
      year: "2026",
      url: "https://doi.org/10.1234/test",
      meta_venue: "SBC IHC",
      meta_link_label_en: "Read paper",
      meta_badge_en: "Best Paper",
      show_in_news: "on",
      published: "on",
    });

    const result = buildEntryPayload(fd, null);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.payload.metadata).toEqual({
      venue: "SBC IHC",
      link_label: { en: "Read paper" },
      badge: { en: "Best Paper" },
    });
  });

  it("builds a project payload with localized category and parsed tech stack", () => {
    const fd = makeFormData({
      type: "project",
      title_en: "Portfolio CMS",
      summary_en: "Unified feed CMS.",
      date: "2026-12",
      meta_project_category_en: "AI Engineering",
      meta_tech_stack: "Next.js, TypeScript, Supabase",
      featured: "on",
      published: "on",
    });

    const result = buildEntryPayload(fd, null);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.payload.metadata).toEqual({
      category: { en: "AI Engineering" },
      tech_stack: ["Next.js", "TypeScript", "Supabase"],
    });
  });

  it("auto-generates a URL-safe slug for notes when omitted", () => {
    const fd = makeFormData({
      type: "note",
      title_en: "Why Unified Feeds Win!",
      summary_en: "Single source of truth.",
      date: "2026-12",
      meta_topic_en: "Architecture",
      meta_body_en: "Full essay body.",
      published: "on",
    });

    const result = buildEntryPayload(fd, null);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.payload.slug).toBe("why-unified-feeds-win");
    expect(result.payload.metadata).toEqual({
      topic: { en: "Architecture" },
      body: { en: "Full essay body." },
    });
  });

  it("builds a certification payload with issuer and rejects missing EN title", () => {
    const bad = buildEntryPayload(
      makeFormData({ type: "certification", title_en: "" }),
      null
    );
    expect(bad.ok).toBe(false);

    const good = buildEntryPayload(
      makeFormData({
        type: "certification",
        title_en: "AWS Solutions Architect",
        year: "2026",
        meta_issuer: "Amazon Web Services",
        show_in_news: "on",
        published: "on",
      }),
      null,
      "2026-12"
    );
    expect(good.ok).toBe(true);
    if (!good.ok) return;
    expect(good.payload.metadata).toEqual({ issuer: "Amazon Web Services" });
  });
});

describe("UnifiedEntry mappers", () => {
  it("projects unified entries cleanly to News, Publication, Project, Note, Honor, and Certification", () => {
    const research = mapEntryRow({
      id: "r1",
      type: "research",
      date: "2026-10",
      year: "2026",
      title: { en: "IHC Paper" },
      summary: { en: "Paper summary" },
      url: "https://doi.org/test",
      show_in_news: true,
      featured: false,
      display_order: 1,
      published: true,
      metadata: { venue: "SBC IHC", link_label: { en: "DOI" } },
    });
    expect(entryToPublication(research).venue).toBe("SBC IHC");
    expect(entryToNewsItem(research).category).toBe("Publication");

    const note = mapEntryRow({
      id: "n1",
      type: "note",
      slug: "unified-feed",
      date: "2026-12",
      title: { en: "Unified Feed" },
      summary: { en: "Excerpt" },
      show_in_news: true,
      published: true,
      metadata: { topic: { en: "Systems" }, body: { en: "Body text" } },
    });
    expect(entryToNote(note).slug).toBe("unified-feed");
    expect(entryToNewsItem(note).url).toBe("/notes/unified-feed");

    const project = mapEntryRow({
      id: "p1",
      type: "project",
      date: "2026-12",
      title: { en: "Tool" },
      summary: { en: "Desc" },
      featured: true,
      published: true,
      metadata: { category: { en: "AI" }, tech_stack: ["TS"] },
    });
    expect(entryToProject(project).techStack).toEqual(["TS"]);

    const honor = mapEntryRow({
      id: "h1",
      type: "honor",
      date: "2025-01",
      year: "2025",
      title: { en: "Summa Cum Laude" },
      summary: { en: "Top graduate" },
      published: true,
      metadata: {},
    });
    expect(entryToHonor(honor).note.en).toBe("Top graduate");

    const cert = mapEntryRow({
      id: "c1",
      type: "certification",
      date: "2026-01",
      year: "2026",
      title: { en: "Product Ops" },
      summary: { en: "Coursera" },
      published: true,
      metadata: { issuer: "Coursera" },
    });
    expect(entryToCertification(cert).issuer).toBe("Coursera");
  });
});
