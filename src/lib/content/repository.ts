import {
  SEED_CERTIFICATIONS,
  SEED_EDUCATION,
  SEED_EXPERIENCES,
  SEED_HONORS,
  SEED_LANGUAGES,
  SEED_NEWS,
  SEED_NOTES,
  SEED_PROJECTS,
  SEED_PUBLICATIONS,
  SEED_SKILL_GROUPS,
} from "./seed";
import {
  EMPTY_PROFILE,
  type CertificationItem,
  type EducationItem,
  type ExperienceItem,
  type HonorItem,
  type LanguageItem,
  type NewsItem,
  type NoteItem,
  type ProjectItem,
  type PublicationItem,
  type SiteProfile,
  type SkillGroup,
} from "./types";
import { createSupabasePublicClient } from "@/lib/supabase/server";
import {
  entryToCertification,
  entryToHonor,
  entryToNewsItem,
  entryToNote,
  entryToProject,
  entryToPublication,
  mapCertificationRow,
  mapEducationRow,
  mapEntryRow,
  mapExperienceRow,
  mapHonorRow,
  mapLanguageRow,
  mapNewsRow,
  mapNoteRow,
  mapProfileRow,
  mapProjectRow,
  mapPublicationRow,
  mapSkillGroupRow,
} from "@/lib/supabase/mappers";

async function withFallback<T>(
  label: string,
  fn: () => Promise<T>,
  fallback: () => T
): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    console.warn(`[content] Falling back to seed ${label}:`, err);
    return fallback();
  }
}

export async function getSiteProfile(): Promise<SiteProfile> {
  return withFallback(
    "site_profile",
    async () => {
      const supabase = createSupabasePublicClient();
      if (!supabase) return EMPTY_PROFILE;

      const { data, error } = await supabase
        .from("site_profile")
        .select("*")
        .eq("id", "main")
        .maybeSingle();

      if (error || !data) {
        if (error) {
          console.warn(
            "[content] Falling back to empty site_profile:",
            error.message
          );
        }
        return EMPTY_PROFILE;
      }

      return mapProfileRow(data);
    },
    () => EMPTY_PROFILE
  );
}

export async function getHonors(items?: HonorItem[]): Promise<HonorItem[]> {
  if (items) {
    return items
      .filter((item) => item.published)
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }

  return withFallback(
    "honors",
    async () => {
      const supabase = createSupabasePublicClient();
      if (!supabase) {
        return SEED_HONORS.filter((item) => item.published).sort(
          (a, b) => a.displayOrder - b.displayOrder
        );
      }

      const { data: entryData, error: entryError } = await supabase
        .from("entries")
        .select("*")
        .eq("published", true)
        .eq("type", "honor")
        .order("display_order", { ascending: true })
        .order("date", { ascending: false });

      if (!entryError && entryData) {
        return entryData.map((row) => entryToHonor(mapEntryRow(row)));
      }

      // Pre-migration fallback to legacy honors table
      const { data, error } = await supabase
        .from("honors")
        .select("*")
        .eq("published", true)
        .order("display_order", { ascending: true });

      if (error || !data) {
        return SEED_HONORS.filter((item) => item.published).sort(
          (a, b) => a.displayOrder - b.displayOrder
        );
      }

      return data.map(mapHonorRow);
    },
    () =>
      SEED_HONORS.filter((item) => item.published).sort(
        (a, b) => a.displayOrder - b.displayOrder
      )
  );
}

export async function getRecentNews(
  limit?: number,
  items?: NewsItem[]
): Promise<NewsItem[]> {
  if (items) {
    const sorted = items
      .filter((item) => item.published)
      .sort((a, b) => b.date.localeCompare(a.date));
    return typeof limit === "number" ? sorted.slice(0, limit) : sorted;
  }

  const seedFallback = () => {
    const sorted = SEED_NEWS.filter((item) => item.published).sort((a, b) =>
      b.date.localeCompare(a.date)
    );
    return typeof limit === "number" ? sorted.slice(0, limit) : sorted;
  };

  return withFallback(
    "news",
    async () => {
      const supabase = createSupabasePublicClient();
      if (!supabase) return seedFallback();

      let entryQuery = supabase
        .from("entries")
        .select("*")
        .eq("published", true)
        .eq("show_in_news", true)
        .order("date", { ascending: false })
        .order("display_order", { ascending: true });

      if (typeof limit === "number") {
        entryQuery = entryQuery.limit(limit);
      }

      const { data: entryData, error: entryError } = await entryQuery;
      if (!entryError && entryData) {
        return entryData.map((row) => entryToNewsItem(mapEntryRow(row)));
      }

      // Pre-migration fallback to legacy news table
      let legacyQuery = supabase
        .from("news")
        .select("*")
        .eq("published", true)
        .order("date", { ascending: false });

      if (typeof limit === "number") {
        legacyQuery = legacyQuery.limit(limit);
      }

      const { data, error } = await legacyQuery;
      if (error || !data) return seedFallback();
      return data.map(mapNewsRow);
    },
    seedFallback
  );
}

export async function getPublications(
  items?: PublicationItem[]
): Promise<PublicationItem[]> {
  if (items) {
    return items
      .filter((item) => item.published)
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }

  const seedFallback = () =>
    SEED_PUBLICATIONS.filter((item) => item.published).sort(
      (a, b) => a.displayOrder - b.displayOrder
    );

  return withFallback(
    "publications",
    async () => {
      const supabase = createSupabasePublicClient();
      if (!supabase) return seedFallback();

      const { data: entryData, error: entryError } = await supabase
        .from("entries")
        .select("*")
        .eq("published", true)
        .eq("type", "research")
        .order("display_order", { ascending: true })
        .order("date", { ascending: false });

      if (!entryError && entryData) {
        return entryData.map((row) => entryToPublication(mapEntryRow(row)));
      }

      const { data, error } = await supabase
        .from("publications")
        .select("*")
        .eq("published", true)
        .order("display_order", { ascending: true });

      if (error || !data) return seedFallback();
      return data.map(mapPublicationRow);
    },
    seedFallback
  );
}

export async function getFeaturedProjects(
  items?: ProjectItem[]
): Promise<ProjectItem[]> {
  if (items) {
    return items
      .filter((item) => item.published && item.featured)
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }

  const seedFallback = () =>
    SEED_PROJECTS.filter((item) => item.published && item.featured).sort(
      (a, b) => a.displayOrder - b.displayOrder
    );

  return withFallback(
    "featured_projects",
    async () => {
      const supabase = createSupabasePublicClient();
      if (!supabase) return seedFallback();

      const { data: entryData, error: entryError } = await supabase
        .from("entries")
        .select("*")
        .eq("published", true)
        .eq("type", "project")
        .eq("featured", true)
        .order("display_order", { ascending: true })
        .order("date", { ascending: false });

      if (!entryError && entryData) {
        return entryData.map((row) => entryToProject(mapEntryRow(row)));
      }

      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .eq("published", true)
        .eq("featured", true)
        .order("display_order", { ascending: true });

      if (error || !data) return seedFallback();
      return data.map(mapProjectRow);
    },
    seedFallback
  );
}

export async function getAllProjects(
  items?: ProjectItem[]
): Promise<ProjectItem[]> {
  if (items) {
    return items
      .filter((item) => item.published)
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }

  const seedFallback = () =>
    SEED_PROJECTS.filter((item) => item.published).sort(
      (a, b) => a.displayOrder - b.displayOrder
    );

  return withFallback(
    "projects",
    async () => {
      const supabase = createSupabasePublicClient();
      if (!supabase) return seedFallback();

      const { data: entryData, error: entryError } = await supabase
        .from("entries")
        .select("*")
        .eq("published", true)
        .eq("type", "project")
        .order("display_order", { ascending: true })
        .order("date", { ascending: false });

      if (!entryError && entryData) {
        return entryData.map((row) => entryToProject(mapEntryRow(row)));
      }

      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .eq("published", true)
        .order("display_order", { ascending: true });

      if (error || !data) return seedFallback();
      return data.map(mapProjectRow);
    },
    seedFallback
  );
}

export async function getExperiences(
  items?: ExperienceItem[]
): Promise<ExperienceItem[]> {
  if (items) {
    return items
      .filter((item) => item.published)
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }

  const seedFallback = () =>
    SEED_EXPERIENCES.filter((item) => item.published).sort(
      (a, b) => a.displayOrder - b.displayOrder
    );

  return withFallback(
    "experiences",
    async () => {
      const supabase = createSupabasePublicClient();
      if (!supabase) return seedFallback();

      const { data, error } = await supabase
        .from("experiences")
        .select("*")
        .eq("published", true)
        .order("display_order", { ascending: true });

      if (error || !data) return seedFallback();
      return data.map(mapExperienceRow);
    },
    seedFallback
  );
}

export async function getEducation(
  items?: EducationItem[]
): Promise<EducationItem[]> {
  if (items) {
    return items
      .filter((item) => item.published)
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }

  const seedFallback = () =>
    SEED_EDUCATION.filter((item) => item.published).sort(
      (a, b) => a.displayOrder - b.displayOrder
    );

  return withFallback(
    "education",
    async () => {
      const supabase = createSupabasePublicClient();
      if (!supabase) return seedFallback();

      const { data, error } = await supabase
        .from("education")
        .select("*")
        .eq("published", true)
        .order("display_order", { ascending: true });

      if (error || !data) return seedFallback();
      return data.map(mapEducationRow);
    },
    seedFallback
  );
}

export async function getCertifications(
  items?: CertificationItem[]
): Promise<CertificationItem[]> {
  if (items) {
    return items
      .filter((item) => item.published)
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }

  const seedFallback = () =>
    SEED_CERTIFICATIONS.filter((item) => item.published).sort(
      (a, b) => a.displayOrder - b.displayOrder
    );

  return withFallback(
    "certifications",
    async () => {
      const supabase = createSupabasePublicClient();
      if (!supabase) return seedFallback();

      const { data: entryData, error: entryError } = await supabase
        .from("entries")
        .select("*")
        .eq("published", true)
        .eq("type", "certification")
        .order("display_order", { ascending: true })
        .order("date", { ascending: false });

      if (!entryError && entryData) {
        return entryData.map((row) => entryToCertification(mapEntryRow(row)));
      }

      const { data, error } = await supabase
        .from("certifications")
        .select("*")
        .eq("published", true)
        .order("display_order", { ascending: true });

      if (error || !data) return seedFallback();
      return data.map(mapCertificationRow);
    },
    seedFallback
  );
}

export async function getLanguages(
  items?: LanguageItem[]
): Promise<LanguageItem[]> {
  if (items) {
    return [...items].sort((a, b) => a.displayOrder - b.displayOrder);
  }

  const seedFallback = () =>
    [...SEED_LANGUAGES].sort((a, b) => a.displayOrder - b.displayOrder);

  return withFallback(
    "languages",
    async () => {
      const supabase = createSupabasePublicClient();
      if (!supabase) return seedFallback();

      const { data, error } = await supabase
        .from("languages")
        .select("*")
        .order("display_order", { ascending: true });

      if (error || !data) return seedFallback();
      return data.map(mapLanguageRow);
    },
    seedFallback
  );
}

export async function getSkillGroups(
  items?: SkillGroup[]
): Promise<SkillGroup[]> {
  if (items) {
    return [...items].sort((a, b) => a.displayOrder - b.displayOrder);
  }

  const seedFallback = () =>
    [...SEED_SKILL_GROUPS].sort((a, b) => a.displayOrder - b.displayOrder);

  return withFallback(
    "skill_groups",
    async () => {
      const supabase = createSupabasePublicClient();
      if (!supabase) return seedFallback();

      const { data, error } = await supabase
        .from("skill_groups")
        .select("*")
        .order("display_order", { ascending: true });

      if (error || !data) return seedFallback();
      return data.map(mapSkillGroupRow);
    },
    seedFallback
  );
}

export async function getNotes(items?: NoteItem[]): Promise<NoteItem[]> {
  if (items) {
    return items
      .filter((item) => item.published)
      .sort((a, b) => b.date.localeCompare(a.date));
  }

  const seedFallback = () =>
    SEED_NOTES.filter((item) => item.published).sort((a, b) =>
      b.date.localeCompare(a.date)
    );

  return withFallback(
    "notes",
    async () => {
      const supabase = createSupabasePublicClient();
      if (!supabase) return seedFallback();

      const { data: entryData, error: entryError } = await supabase
        .from("entries")
        .select("*")
        .eq("published", true)
        .eq("type", "note")
        .order("date", { ascending: false });

      if (!entryError && entryData) {
        return entryData.map((row) => entryToNote(mapEntryRow(row)));
      }

      const { data, error } = await supabase
        .from("notes")
        .select("*")
        .eq("published", true)
        .order("date", { ascending: false });

      if (error || !data) return seedFallback();
      return data.map(mapNoteRow);
    },
    seedFallback
  );
}

export async function getNoteBySlug(
  slug: string,
  items?: NoteItem[]
): Promise<NoteItem | null> {
  if (items) {
    return items.find((item) => item.published && item.slug === slug) ?? null;
  }

  const seedFallback = () =>
    SEED_NOTES.find((item) => item.published && item.slug === slug) ?? null;

  return withFallback(
    "note_by_slug",
    async () => {
      const supabase = createSupabasePublicClient();
      if (!supabase) return seedFallback();

      const { data: entryData, error: entryError } = await supabase
        .from("entries")
        .select("*")
        .eq("type", "note")
        .eq("slug", slug)
        .eq("published", true)
        .maybeSingle();

      if (!entryError) {
        return entryData ? entryToNote(mapEntryRow(entryData)) : null;
      }

      const { data, error } = await supabase
        .from("notes")
        .select("*")
        .eq("slug", slug)
        .eq("published", true)
        .maybeSingle();

      if (error) return seedFallback();
      return data ? mapNoteRow(data) : null;
    },
    seedFallback
  );
}

export async function getBlogPosts(items?: NoteItem[]): Promise<NoteItem[]> {
  return getNotes(items);
}

export async function getBlogPostBySlug(
  slug: string,
  items?: NoteItem[]
): Promise<NoteItem | null> {
  return getNoteBySlug(slug, items);
}
