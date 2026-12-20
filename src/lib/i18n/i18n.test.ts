import { describe, expect, it } from "vitest";
import {
  buildLocalizedHref,
  isValidLocale,
  localizePath,
} from "./config";
import { getDictionary, resolveLocalizedText } from "./dictionaries";

describe("i18n config helpers", () => {
  it("validates supported locales and rejects unsupported ones", () => {
    expect(isValidLocale("en")).toBe(true);
    expect(isValidLocale("pt")).toBe(true);
    expect(isValidLocale("es")).toBe(true);
    expect(isValidLocale("fr")).toBe(false);
    expect(isValidLocale("")).toBe(false);
  });

  it("builds localized hrefs cleanly", () => {
    expect(buildLocalizedHref("en", "")).toBe("/");
    expect(buildLocalizedHref("en", "/projects")).toBe("/projects");
    expect(buildLocalizedHref("en", "blog/my-post")).toBe("/blog/my-post");
  });

  it("switches locale while preserving current path", () => {
    expect(localizePath("/en", "pt")).toBe("/pt");
    expect(localizePath("/en/projects", "pt")).toBe("/pt/projects");
    expect(localizePath("/pt/research/rag", "es")).toBe("/es/research/rag");
    expect(localizePath("/", "es")).toBe("/es");
    expect(localizePath("/about", "pt")).toBe("/pt/about");
  });
});

describe("i18n dictionaries & fallback", () => {
  it("returns localized navigation and headlines for en, pt, es", () => {
    expect(getDictionary("en").site.headline).toBe(
      "Product Ops / AI Builder + Research"
    );
    expect(getDictionary("pt").nav.research).toBe("Pesquisa");
    expect(getDictionary("es").nav.news).toBe("Actualizaciones");
  });

  it("falls back to English when a localized key is missing or empty", () => {
    const partial = getDictionary("pt", {
      nav: { home: "Início", projects: "" },
    });

    expect(partial.nav.home).toBe("Início");
    expect(partial.nav.projects).toBe("Projects");
    expect(partial.nav.about).toBe("About");
  });

  it("resolves multilingual text objects with EN fallback", () => {
    const text = { en: "Hello", pt: "Olá", es: "  " };
    expect(resolveLocalizedText(text, "pt")).toBe("Olá");
    expect(resolveLocalizedText(text, "es")).toBe("Hello");
    expect(resolveLocalizedText({ en: "Only EN" }, "pt")).toBe("Only EN");
  });
});
