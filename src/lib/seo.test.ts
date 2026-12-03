import { describe, expect, it } from "vitest";
import {
  buildLocaleAlternates,
  buildProfileJsonLd,
  getSiteUrl,
  serializeJsonLd,
} from "./seo";
import { SEED_PROFILE } from "@/lib/content/seed";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";

describe("SEO, JSON-LD, sitemap & robots", () => {
  it("resolves site URL with explicit -> VERCEL_URL -> localhost fallback and normalizes missing protocol", () => {
    expect(
      getSiteUrl({ NEXT_PUBLIC_SITE_URL: "https://moretti.wiki/" })
    ).toBe("https://moretti.wiki");
    expect(
      getSiteUrl({ NEXT_PUBLIC_SITE_URL: "moretti-wiki.vercel.app" })
    ).toBe("https://moretti-wiki.vercel.app");
    expect(getSiteUrl({ VERCEL_URL: "moretti-wiki.vercel.app" })).toBe(
      "https://moretti-wiki.vercel.app"
    );
    expect(getSiteUrl({})).toBe("http://localhost:3000");
  });

  it("builds canonical and hreflang alternates for en, pt, es, and x-default", () => {
    const alt = buildLocaleAlternates("/projects", "pt", "https://moretti.wiki");
    expect(alt.canonical).toBe("https://moretti.wiki/pt/projects");
    expect(alt.languages).toEqual({
      en: "https://moretti.wiki/en/projects",
      pt: "https://moretti.wiki/pt/projects",
      es: "https://moretti.wiki/es/projects",
      "x-default": "https://moretti.wiki/en/projects",
    });
  });

  it("builds ProfilePage JSON-LD and escapes < for XSS safety", () => {
    const jsonLd = buildProfileJsonLd(
      { ...SEED_PROFILE, fullName: "Gui <script>" },
      "en",
      "https://moretti.wiki"
    );
    expect(jsonLd["@type"]).toBe("ProfilePage");
    expect(jsonLd.mainEntity["@type"]).toBe("Person");

    const serialized = serializeJsonLd(jsonLd);
    expect(serialized).not.toContain("<script>");
    expect(serialized).toContain("\\u003cscript>");
  });

  it("generates robots.txt disallowing /admin and linking sitemap.xml", () => {
    const config = robots();
    expect(config.sitemap).toMatch(/\/sitemap\.xml$/);
    const rules = Array.isArray(config.rules) ? config.rules[0] : config.rules;
    expect(rules.disallow).toContain("/admin");
  });

  it("generates sitemap.xml containing localized public routes and zero /admin routes", async () => {
    const entries = await sitemap();
    const urls = entries.map((e) => e.url);

    expect(urls.some((u) => u.endsWith("/en"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/pt/projects"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/es/research"))).toBe(true);
    expect(urls.some((u) => u.includes("/admin"))).toBe(false);
  });
});
