import { describe, expect, it } from "vitest";
import {
  buildBlogPostingJsonLd,
  buildLocaleAlternates,
  buildMetaDescription,
  buildPersonJsonLd,
  buildProfileJsonLd,
  getSiteUrl,
  serializeJsonLd,
  stripMarkdown,
} from "./seo";
import type { SiteProfile } from "@/lib/content/types";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";

const TEST_PROFILE: SiteProfile = {
  fullName: "Guilherme Lima Moretti",
  jobTitle: "Product Ops",
  alternateNames: ["Guilherme Moretti", "Gui Moretti"],
  affiliations: ["ABC Evo"],
  knowsAbout: [
    "Product Operations",
    "Multi-Agent Systems",
    "Product Analytics",
    "Human-Computer Interaction",
    "Applied AI Workflows",
  ],
  headline: {
    en: "Product Ops / AI Builder + Research",
  },
  bio: {
    en: "A **Product & Operations builder** bridging Product, Engineering, and Domain Experts to make AI workflows and product data reliable, measurable, and adopted in production across teams and organizations worldwide.",
  },
  extendedBio: { en: "" },
  callout: { en: "" },
  email: "guilherme.morettti@gmail.com",
  headshotUrl: null,
  cvPdfUrl: null,
  linkedinUrl: "https://www.linkedin.com/in/guimoretti",
  githubUrl: "https://github.com/GuirraMoretti",
  orcidUrl: "https://orcid.org/0009-0008-5660-810X",
  scholarUrl: "https://scholar.google.com/citations?user=_ALgasEAAAAJ&hl=en",
  sameAsUrls: [],
};

describe("SEO, JSON-LD, sitemap & robots", () => {
  it("resolves site URL with explicit -> VERCEL_URL -> localhost fallback and normalizes missing protocol", () => {
    expect(
      getSiteUrl({ SITE_URL: "https://moretti.wiki/" })
    ).toBe("https://moretti.wiki");
    expect(
      getSiteUrl({ SITE_URL: "moretti-wiki.vercel.app" })
    ).toBe("https://moretti-wiki.vercel.app");
    expect(getSiteUrl({ VERCEL_URL: "moretti-wiki.vercel.app" })).toBe(
      "https://moretti-wiki.vercel.app"
    );
    expect(getSiteUrl({})).toBe("http://localhost:3000");
    // The old public variable is no longer read.
    expect(
      getSiteUrl({ NEXT_PUBLIC_SITE_URL: "https://old.example.org" })
    ).toBe("http://localhost:3000");
  });

  it("builds an unprefixed canonical URL without hreflang alternates", () => {
    const alt = buildLocaleAlternates("/projects", "en", "https://moretti.wiki");
    expect(alt).toEqual({ canonical: "https://moretti.wiki/projects" });
    expect(buildLocaleAlternates("", "en", "https://moretti.wiki")).toEqual({
      canonical: "https://moretti.wiki/",
    });
  });

  it("strips markdown markers cleanly for plain-text structured data descriptions", () => {
    expect(
      stripMarkdown(
        "A **Product & Operations** builder at [ABC Evo](https://example.com) using `SQL`."
      )
    ).toBe("A Product & Operations builder at ABC Evo using SQL.");
  });

  it("builds a concise plain-text meta description capped at 155 characters", () => {
    const desc = buildMetaDescription(TEST_PROFILE, "en");
    expect(desc.length).toBeLessThanOrEqual(155);
    expect(desc).not.toContain("**");
    expect(desc.endsWith("…")).toBe(true);

    const headlineFallback = buildMetaDescription(
      { ...TEST_PROFILE, bio: { en: "" } },
      "en"
    );
    expect(headlineFallback).toBe("Product Ops / AI Builder + Research");
  });

  it("builds complete Schema.org Person JSON-LD with required Knowledge Panel fields and zero award inflation", () => {
    const person = buildPersonJsonLd(
      {
        ...TEST_PROFILE,
        headshotUrl: "profile/headshot.jpg",
        sameAsUrls: [
          "https://www.linkedin.com/in/guimoretti", // duplicate
          "not-a-valid-url", // invalid
          "javascript:alert(1)", // non-http(s)
          "https://lattes.cnpq.br/1234567890",
        ],
      },
      "en",
      "https://moretti.wiki/"
    );

    expect(person["@context"]).toBe("https://schema.org");
    expect(person["@type"]).toBe("Person");
    expect(person["@id"]).toBe("https://moretti.wiki/#person");
    expect(person.name).toBe("Guilherme Lima Moretti");
    expect(person.alternateName).toEqual(["Guilherme Moretti", "Gui Moretti"]);
    expect(person.url).toBe("https://moretti.wiki");
    expect(person.image).toBe("https://moretti.wiki/api/headshot");
    expect(person.jobTitle).toBe("Product Ops");
    expect(person.description).not.toContain("**");
    expect((person.description ?? "").length).toBeLessThanOrEqual(155);
    expect(person.affiliation).toEqual([
      { "@type": "Organization", name: "ABC Evo" },
    ]);
    expect(person.alumniOf).toEqual([
      { "@type": "CollegeOrUniversity", name: "Universidade Federal do Ceará" },
      { "@type": "CollegeOrUniversity", name: "Universidad de Cádiz" },
    ]);
    expect(person.knowsAbout).toEqual([
      "Product Operations",
      "Multi-Agent Systems",
      "Product Analytics",
      "Human-Computer Interaction",
      "Applied AI Workflows",
    ]);
    expect(person.sameAs).toEqual([
      "https://www.linkedin.com/in/guimoretti",
      "https://github.com/GuirraMoretti",
      "https://scholar.google.com/citations?user=_ALgasEAAAAJ&hl=en",
      "https://orcid.org/0009-0008-5660-810X",
      "https://lattes.cnpq.br/1234567890",
    ]);
    expect("award" in person).toBe(false);

    // Valid JSON round-trip with no undefined/null leaks
    const parsed = JSON.parse(serializeJsonLd(person));
    expect(parsed["@type"]).toBe("Person");
  });

  it("omits optional Person properties cleanly when unset or empty", () => {
    const person = buildPersonJsonLd(
      {
        ...TEST_PROFILE,
        headshotUrl: null,
        alternateNames: [],
        affiliations: [],
        knowsAbout: [],
        sameAsUrls: [],
      },
      "en",
      "https://moretti.wiki"
    );

    expect("image" in person).toBe(false);
    expect("alternateName" in person).toBe(false);
    expect("affiliation" in person).toBe(false);
    expect("knowsAbout" in person).toBe(false);
  });

  it("builds ProfilePage JSON-LD referencing Person @id and escapes < for XSS safety", () => {
    const jsonLd = buildProfileJsonLd(
      { ...TEST_PROFILE, fullName: "Gui <script>" },
      "en",
      "https://moretti.wiki"
    );
    expect(jsonLd["@context"]).toBe("https://schema.org");
    expect(jsonLd["@type"]).toBe("ProfilePage");
    expect(jsonLd["@id"]).toBe("https://moretti.wiki/#profilepage");
    expect(jsonLd.mainEntity).toEqual({
      "@id": "https://moretti.wiki/#person",
    });

    const serialized = serializeJsonLd(jsonLd);
    expect(serialized).not.toContain("<script>");
    expect(serialized).toContain("\\u003cscript>");
  });

  it("generates robots.txt linking sitemap.xml without advertising /admin", () => {
    const config = robots();
    expect(config.sitemap).toMatch(/\/sitemap\.xml$/);
    const rules = Array.isArray(config.rules) ? config.rules[0] : config.rules;
    const disallow = Array.isArray(rules.disallow)
      ? rules.disallow
      : rules.disallow
        ? [rules.disallow]
        : [];
    expect(disallow).not.toContain("/admin");
  });

  it("generates sitemap.xml containing active EN routes including /blog and excluding deactivated locales and /admin", async () => {
    const entries = await sitemap();
    const urls = entries.map((e) => e.url);

    expect(urls.some((u) => u.endsWith("/"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/about"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/blog"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/research"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/projects"))).toBe(false);
    expect(urls.some((u) => u.endsWith("/notes"))).toBe(false);
    expect(urls.some((u) => /\/(en|pt|es)(\/|$)/.test(new URL(u).pathname))).toBe(false);
    expect(urls.some((u) => u.includes("/pt"))).toBe(false);
    expect(urls.some((u) => u.includes("/es"))).toBe(false);
    expect(urls.some((u) => u.includes("/admin"))).toBe(false);
  });

  it("builds valid Schema.org BlogPosting JSON-LD with author @id and escaped headline", () => {
    const blogJsonLd = buildBlogPostingJsonLd(
      {
        id: "post-1",
        slug: "multi-agent-rag",
        date: "2026-12-18",
        topic: { en: "AI" },
        title: { en: "Multi-Agent RAG <script>" },
        excerpt: { en: "**Reliable** retrieval workflows." },
        body: { en: "Body" },
        imageUrl: "entries/cover.jpg",
        published: true,
      },
      TEST_PROFILE,
      "en",
      "https://moretti.wiki"
    );

    expect(blogJsonLd["@type"]).toBe("BlogPosting");
    expect(blogJsonLd.url).toBe("https://moretti.wiki/blog/multi-agent-rag");
    expect(blogJsonLd.image).toBe(
      "https://moretti.wiki/api/assets/entries/cover.jpg"
    );
    expect(blogJsonLd.description).toBe("Reliable retrieval workflows.");
    expect(blogJsonLd.author["@id"]).toBe("https://moretti.wiki/#person");
    expect(serializeJsonLd(blogJsonLd)).not.toContain("<script>");
  });
});
