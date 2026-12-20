import { describe, expect, it } from "vitest";
import { sectionMetadata } from "./page-metadata";

describe("sectionMetadata", () => {
  it("gives a section page its own title, description, and unprefixed canonical", async () => {
    process.env.SITE_URL = "https://www.example.tech";
    const generate = sectionMetadata("research", "/research", "researchSubtitle");
    const metadata = await generate({ params: Promise.resolve({ locale: "en" }) });

    expect(metadata.title).toBe("Research");
    expect(metadata.description).toMatch(/publications/i);
    expect(metadata.alternates).toEqual({
      canonical: "https://www.example.tech/research",
    });
    delete process.env.SITE_URL;
  });

  it("returns no metadata for an invalid locale", async () => {
    const generate = sectionMetadata("about", "/about", "aboutSubtitle");
    expect(await generate({ params: Promise.resolve({ locale: "xx" }) })).toEqual({});
  });
});
