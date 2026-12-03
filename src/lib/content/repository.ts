import {
  SEED_CERTIFICATIONS,
  SEED_EDUCATION,
  SEED_EXPERIENCES,
  SEED_HONORS,
  SEED_LANGUAGES,
  SEED_NEWS,
  SEED_NOTES,
  SEED_PROFILE,
  SEED_PROJECTS,
  SEED_PUBLICATIONS,
  SEED_SKILL_GROUPS,
} from "./seed";
import type {
  CertificationItem,
  EducationItem,
  ExperienceItem,
  HonorItem,
  LanguageItem,
  NewsItem,
  NoteItem,
  ProjectItem,
  PublicationItem,
  SiteProfile,
  SkillGroup,
} from "./types";

export async function getSiteProfile(): Promise<SiteProfile> {
  return SEED_PROFILE;
}

export async function getHonors(
  items: HonorItem[] = SEED_HONORS
): Promise<HonorItem[]> {
  return items
    .filter((item) => item.published)
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function getRecentNews(
  limit?: number,
  items: NewsItem[] = SEED_NEWS
): Promise<NewsItem[]> {
  const sorted = items
    .filter((item) => item.published)
    .sort((a, b) => b.date.localeCompare(a.date));

  return typeof limit === "number" ? sorted.slice(0, limit) : sorted;
}

export async function getPublications(
  items: PublicationItem[] = SEED_PUBLICATIONS
): Promise<PublicationItem[]> {
  return items
    .filter((item) => item.published)
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function getFeaturedProjects(
  items: ProjectItem[] = SEED_PROJECTS
): Promise<ProjectItem[]> {
  return items
    .filter((item) => item.published && item.featured)
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function getAllProjects(
  items: ProjectItem[] = SEED_PROJECTS
): Promise<ProjectItem[]> {
  return items
    .filter((item) => item.published)
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function getExperiences(
  items: ExperienceItem[] = SEED_EXPERIENCES
): Promise<ExperienceItem[]> {
  return items
    .filter((item) => item.published)
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function getEducation(
  items: EducationItem[] = SEED_EDUCATION
): Promise<EducationItem[]> {
  return items
    .filter((item) => item.published)
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function getCertifications(
  items: CertificationItem[] = SEED_CERTIFICATIONS
): Promise<CertificationItem[]> {
  return items
    .filter((item) => item.published)
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function getLanguages(
  items: LanguageItem[] = SEED_LANGUAGES
): Promise<LanguageItem[]> {
  return [...items].sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function getSkillGroups(
  items: SkillGroup[] = SEED_SKILL_GROUPS
): Promise<SkillGroup[]> {
  return [...items].sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function getNotes(
  items: NoteItem[] = SEED_NOTES
): Promise<NoteItem[]> {
  return items
    .filter((item) => item.published)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export async function getNoteBySlug(
  slug: string,
  items: NoteItem[] = SEED_NOTES
): Promise<NoteItem | null> {
  const found = items.find((item) => item.published && item.slug === slug);
  return found ?? null;
}
