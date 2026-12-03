import { describe, expect, it } from "vitest";
import { buildCrossPostNewsPayload, getCurrentYearMonth } from "./news-crosspost";

describe("news cross-post payload builder", () => {
  const fixedDate = new Date("2026-12-03T15:00:00Z");

  it("formats current UTC YYYY-MM cleanly", () => {
    expect(getCurrentYearMonth(fixedDate)).toBe("2026-12");
  });

  it("builds a Publication cross-post with DOI link and thumbnail", () => {
    const payload = buildCrossPostNewsPayload(
      {
        kind: "publication",
        title: { en: "New Paper", pt: "Novo Artigo" },
        summary: { en: "Abstract text" },
        url: "https://doi.org/10.1234/demo",
        imageUrl: "publications/paper.jpg",
        published: true,
      },
      fixedDate
    );

    expect(payload).toEqual({
      date: "2026-12",
      category: "Publication",
      featured: false,
      title: { en: "New Paper", pt: "Novo Artigo" },
      summary: { en: "Abstract text" },
      url: "https://doi.org/10.1234/demo",
      image_url: "publications/paper.jpg",
      published: true,
    });
  });

  it("builds a Note cross-post using slug URL and note date", () => {
    const payload = buildCrossPostNewsPayload(
      {
        kind: "note",
        title: { en: "My Note" },
        summary: { en: "Short excerpt" },
        slug: "my-note",
        date: "2026-11",
        published: false,
      },
      fixedDate
    );

    expect(payload.category).toBe("Note");
    expect(payload.url).toBe("/notes/my-note");
    expect(payload.date).toBe("2026-11");
    expect(payload.published).toBe(false);
  });

  it("falls back to default route URL and title summary when optional fields are blank", () => {
    const honorPayload = buildCrossPostNewsPayload(
      {
        kind: "honor",
        title: { en: "Best Poster Award" },
        summary: { en: "" },
        url: null,
        published: true,
      },
      fixedDate
    );

    expect(honorPayload.category).toBe("Award");
    expect(honorPayload.url).toBe("/cv");
    expect(honorPayload.summary).toEqual({ en: "Best Poster Award" });

    const projPayload = buildCrossPostNewsPayload(
      {
        kind: "project",
        title: { en: "New System" },
        summary: { en: "Built X" },
        url: "",
        published: true,
      },
      fixedDate
    );

    expect(projPayload.category).toBe("Project");
    expect(projPayload.url).toBe("/projects");
  });
});
