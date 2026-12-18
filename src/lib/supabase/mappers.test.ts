import { describe, expect, it } from "vitest";
import { DEFAULT_CALENDAR_URL } from "@/lib/content/types";
import {
  mapCertificationRow,
  mapEducationRow,
  mapExperienceRow,
  mapHonorRow,
  mapLanguageRow,
  mapNewsRow,
  mapNoteRow,
  mapProfileRow,
  mapProjectRow,
  mapPublicationRow,
  mapSkillGroupRow,
} from "./mappers";

describe("Supabase row-to-domain mappers", () => {
  it("maps site_profile with nullable headshot_url and cv_pdf_url", () => {
    const mapped = mapProfileRow({
      full_name: "Guilherme Lima Moretti",
      headline: { en: "Product Ops / AI Builder + Research", pt: "PT" },
      bio: { en: "Bio EN" },
      extended_bio: { en: "Extended EN" },
      callout: { en: "Callout EN" },
      email: "guilherme.morettti@gmail.com",
      headshot_url: null,
      cv_pdf_url: "  ",
      linkedin_url: "https://linkedin.com/in/guimoretti",
      github_url: "https://github.com/GuirraMoretti",
    });

    expect(mapped.fullName).toBe("Guilherme Lima Moretti");
    expect(mapped.headline).toEqual({
      en: "Product Ops / AI Builder + Research",
      pt: "PT",
    });
    expect(mapped.headshotUrl).toBeNull();
    expect(mapped.cvPdfUrl).toBeNull();
    // Falls back to DEFAULT_CALENDAR_URL when calendar_url column is not yet present on row
    expect(mapped.calendarUrl).toBe(DEFAULT_CALENDAR_URL);

    // Maps explicit calendar_url and allows clearing to null when column exists
    const withCustomCalendar = mapProfileRow({
      full_name: "Guilherme",
      headline: { en: "Headline" },
      bio: { en: "Bio" },
      extended_bio: { en: "Ext" },
      callout: { en: "Callout" },
      email: "guilherme.moretti@alu.ufc.br",
      calendar_url: "https://cal.com/guimoretti",
      linkedin_url: "",
      github_url: "",
    });
    expect(withCustomCalendar.calendarUrl).toBe("https://cal.com/guimoretti");

    const withClearedCalendar = mapProfileRow({
      full_name: "Guilherme",
      headline: { en: "Headline" },
      bio: { en: "Bio" },
      extended_bio: { en: "Ext" },
      callout: { en: "Callout" },
      email: "guilherme.moretti@alu.ufc.br",
      calendar_url: null,
      linkedin_url: "",
      github_url: "",
    });
    expect(withClearedCalendar.calendarUrl).toBeNull();
  });

  it("maps honors, news, publications, and projects cleanly", () => {
    const honor = mapHonorRow({
      id: "h1",
      title: { en: "Award" },
      note: { en: "Note" },
      year: "2026",
      url: "https://example.com",
      display_order: 2,
      published: true,
    });
    expect(honor.url).toBe("https://example.com");
    expect(honor.displayOrder).toBe(2);

    const news = mapNewsRow({
      id: "n1",
      date: "2026-09",
      title: { en: "News" },
      summary: { en: "Summary" },
      url: null,
      published: true,
    });
    expect(news.url).toBeUndefined();

    const pub = mapPublicationRow({
      id: "p1",
      venue: "IHC 2026",
      year: "2026",
      title: { en: "Paper" },
      summary: { en: "Abstract" },
      doi_or_url: "https://doi.org/10.1234",
      link_label: null,
      badge: { en: "Best Poster" },
      display_order: 1,
      published: true,
    });
    expect(pub.linkLabel).toBeUndefined();
    expect(pub.badge).toEqual({ en: "Best Poster" });

    const project = mapProjectRow({
      id: "pr1",
      category: { en: "AI Product" },
      title: { en: "LIA" },
      summary: { en: "Voice AI" },
      tech_stack: ["Next.js", "Supabase"],
      url: "/projects",
      featured: true,
      display_order: 1,
      published: true,
    });
    expect(project.techStack).toEqual(["Next.js", "Supabase"]);
    expect(project.featured).toBe(true);
  });

  it("maps experiences, education, certifications, languages, skill groups, and notes safely", () => {
    const exp = mapExperienceRow({
      id: "e1",
      role: { en: "Product Ops" },
      organization: "ABC Fitness Evo",
      location: { en: "Remote" },
      period: { en: "2024 - Present" },
      summary: { en: "Summary" },
      highlights: [{ en: "Impact 1" }],
      display_order: 1,
      published: true,
    });
    expect(exp.highlights).toEqual([{ en: "Impact 1" }]);

    const edu = mapEducationRow({
      id: "ed1",
      degree: { en: "B.S." },
      institution: "UFC",
      period: "2022 - 2026",
      details: { en: "GPA 8.5" },
      display_order: 1,
      published: true,
    });
    expect(edu.institution).toBe("UFC");

    const cert = mapCertificationRow({
      id: "c1",
      name: { en: "TOEFL" },
      issuer: "ETS",
      year: "2026",
      display_order: 1,
      published: true,
    });
    expect(cert.issuer).toBe("ETS");

    const lang = mapLanguageRow({
      id: "l1",
      name: { en: "English" },
      level: { en: "B2" },
      display_order: 1,
    });
    expect(lang.level.en).toBe("B2");

    const skills = mapSkillGroupRow({
      id: "s1",
      category: { en: "AI" },
      items: ["RAG", "LangGraph"],
      display_order: 1,
    });
    expect(skills.items).toEqual(["RAG", "LangGraph"]);

    const note = mapNoteRow({
      id: "nt1",
      slug: "hello-world",
      date: "2026-08",
      topic: { en: "Product Ops" },
      title: { en: "Title" },
      excerpt: { en: "Excerpt" },
      body: { en: "Paragraph 1\n\nParagraph 2" },
      published: true,
    });
    expect(note.slug).toBe("hello-world");
  });
});
