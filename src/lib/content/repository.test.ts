import { describe, expect, it } from "vitest";
import {
  getAllProjects,
  getExperiences,
  getFeaturedProjects,
  getHonors,
  getNoteBySlug,
  getNotes,
  getPublications,
  getRecentNews,
  getSiteProfile,
} from "./repository";
import { SEED_HONORS, SEED_NEWS, SEED_NOTES, SEED_PROJECTS } from "./seed";

describe("content repository", () => {
  it("returns site profile with email and headline", async () => {
    const profile = await getSiteProfile();
    expect(profile.fullName).toBe("Guilherme Lima Moretti");
    expect(profile.email).toBe("guilherme.morettti@gmail.com");
    expect(profile.headline.en).toBe("Product Ops / AI Builder + Research");
  });

  it("filters unpublished honors and sorts by displayOrder", async () => {
    const honors = await getHonors([
      { ...SEED_HONORS[1], displayOrder: 2, published: true },
      { ...SEED_HONORS[0], displayOrder: 1, published: true },
      { ...SEED_HONORS[2], displayOrder: 0, published: false },
    ]);

    expect(honors).toHaveLength(2);
    expect(honors[0].id).toBe(SEED_HONORS[0].id);
    expect(honors[1].id).toBe(SEED_HONORS[1].id);
  });

  it("sorts news reverse-chronologically and respects limit", async () => {
    const news = await getRecentNews(2, [
      { ...SEED_NEWS[3], date: "2025-10", published: true },
      { ...SEED_NEWS[0], date: "2026-09", published: true },
      { ...SEED_NEWS[1], date: "2026-07", published: true },
      { ...SEED_NEWS[2], date: "2026-12", published: false },
    ]);

    expect(news).toHaveLength(2);
    expect(news[0].date).toBe("2026-09");
    expect(news[1].date).toBe("2026-07");
  });

  it("returns published publications sorted by displayOrder", async () => {
    const pubs = await getPublications();
    expect(pubs).toHaveLength(3);
    expect(pubs[0].displayOrder).toBeLessThan(pubs[1].displayOrder);
  });

  it("returns only published featured projects sorted by displayOrder", async () => {
    const projects = await getFeaturedProjects([
      { ...SEED_PROJECTS[1], featured: true, published: true, displayOrder: 2 },
      { ...SEED_PROJECTS[0], featured: true, published: true, displayOrder: 1 },
      {
        ...SEED_PROJECTS[2],
        featured: false,
        published: true,
        displayOrder: 0,
      },
      {
        ...SEED_PROJECTS[3],
        featured: true,
        published: false,
        displayOrder: 0,
      },
    ]);

    expect(projects).toHaveLength(2);
    expect(projects[0].id).toBe(SEED_PROJECTS[0].id);
    expect(projects[1].id).toBe(SEED_PROJECTS[1].id);
  });

  it("returns all published projects including non-featured ones", async () => {
    const all = await getAllProjects();
    const featured = await getFeaturedProjects();
    expect(all.length).toBeGreaterThan(featured.length);
  });

  it("returns published experiences sorted by displayOrder", async () => {
    const experiences = await getExperiences();
    expect(experiences.length).toBeGreaterThanOrEqual(4);
    expect(experiences[0].displayOrder).toBeLessThan(
      experiences[1].displayOrder
    );
  });

  it("fetches published notes and hides unpublished or unknown slugs", async () => {
    const notes = await getNotes();
    expect(notes.length).toBeGreaterThanOrEqual(2);

    const valid = await getNoteBySlug(SEED_NOTES[0].slug);
    expect(valid?.id).toBe(SEED_NOTES[0].id);

    const hidden = await getNoteBySlug("draft-note", [
      { ...SEED_NOTES[0], slug: "draft-note", published: false },
    ]);
    expect(hidden).toBeNull();

    const missing = await getNoteBySlug("does-not-exist");
    expect(missing).toBeNull();
  });
});
