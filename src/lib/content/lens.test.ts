import { describe, expect, it } from "vitest";
import { classifyNewsPerspective, matchesPerspective } from "./lens";

describe("Home perspective lens classification", () => {
  it("classifies explicit research/academic categories as research", () => {
    expect(
      classifyNewsPerspective({
        category: "Publication",
        title: { en: "Paper published" },
        summary: { en: "Details" },
        url: undefined,
      })
    ).toBe("research");

    expect(
      classifyNewsPerspective({
        category: "Conference",
        title: { en: "IHC Poster" },
        summary: { en: "Accepted" },
        url: "/research",
      })
    ).toBe("research");

    expect(
      classifyNewsPerspective({
        category: "Award",
        title: { en: "Best Poster" },
        summary: { en: "WESAAC" },
        url: undefined,
      })
    ).toBe("research");
  });

  it("classifies explicit builder/production categories as builder", () => {
    expect(
      classifyNewsPerspective({
        category: "Project",
        title: { en: "Shipped LIA" },
        summary: { en: "Voice AI simulator" },
        url: "/projects",
      })
    ).toBe("builder");

    expect(
      classifyNewsPerspective({
        category: "Career",
        title: { en: "Joined ABC Fitness" },
        summary: { en: "Product Ops" },
        url: undefined,
      })
    ).toBe("builder");
  });

  it("falls back to keyword and URL signals when category is generic", () => {
    expect(
      classifyNewsPerspective({
        category: "Milestone",
        title: { en: "Graduated UFC with Summa Cum Laude thesis" },
        summary: { en: "Academic exchange at Universidad de Cádiz" },
        url: "https://repositorio.ufc.br/handle/riufc/85966",
      })
    ).toBe("research");

    expect(
      classifyNewsPerspective({
        category: "Update",
        title: { en: "Launched LIA corporate pilot" },
        summary: { en: "Real-time AI sales simulator for B2B reps" },
        url: "/projects",
      })
    ).toBe("builder");
  });

  it("matches all items under 'all' and isolates tracks under 'builder' and 'research'", () => {
    const pub = {
      category: "Publication",
      title: { en: "REIC 2026" },
      summary: { en: "Multi-Agent RAG" },
      url: "https://doi.org/10.5753/reic.2026.7184",
    };
    const proj = {
      category: "Project",
      title: { en: "Slack AI Agent" },
      summary: { en: "Product usage intelligence" },
      url: "/projects",
    };

    expect(matchesPerspective(pub, "all")).toBe(true);
    expect(matchesPerspective(proj, "all")).toBe(true);
    expect(matchesPerspective(pub, "research")).toBe(true);
    expect(matchesPerspective(pub, "builder")).toBe(false);
    expect(matchesPerspective(proj, "builder")).toBe(true);
    expect(matchesPerspective(proj, "research")).toBe(false);
  });
});
