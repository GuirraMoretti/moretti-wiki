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
import { createSupabasePublicClient } from "@/lib/supabase/server";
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
      if (!supabase) return SEED_PROFILE;

      const { data, error } = await supabase
        .from("site_profile")
        .select("*")
        .eq("id", "main")
        .maybeSingle();

      if (error || !data) {
        if (error) {
          console.warn(
            "[content] Falling back to seed site_profile:",
            error.message
          );
        }
        return SEED_PROFILE;
      }

      return mapProfileRow(data);
    },
    () => SEED_PROFILE
  );
}

export async function getHonors(items?: HonorItem[]): Promise<HonorItem[]> {
  if (items) {
    return items
      .filter((item) => item.published)
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return SEED_HONORS.filter((item) => item.published).sort(
      (a, b) => a.displayOrder - b.displayOrder
    );
  }

  const { data, error } = await supabase
    .from("honors")
    .select("*")
    .eq("published", true)
    .order("display_order", { ascending: true });

  if (error || !data) {
    if (error) {
      console.warn("[content] Falling back to seed honors:", error.message);
    }
    return SEED_HONORS.filter((item) => item.published).sort(
      (a, b) => a.displayOrder - b.displayOrder
    );
  }

  return data.map(mapHonorRow);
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

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    const sorted = SEED_NEWS.filter((item) => item.published).sort((a, b) =>
      b.date.localeCompare(a.date)
    );
    return typeof limit === "number" ? sorted.slice(0, limit) : sorted;
  }

  let query = supabase
    .from("news")
    .select("*")
    .eq("published", true)
    .order("date", { ascending: false });

  if (typeof limit === "number") {
    query = query.limit(limit);
  }

  const { data, error } = await query;

  if (error || !data) {
    if (error) {
      console.warn("[content] Falling back to seed news:", error.message);
    }
    const sorted = SEED_NEWS.filter((item) => item.published).sort((a, b) =>
      b.date.localeCompare(a.date)
    );
    return typeof limit === "number" ? sorted.slice(0, limit) : sorted;
  }

  return data.map(mapNewsRow);
}

export async function getPublications(
  items?: PublicationItem[]
): Promise<PublicationItem[]> {
  if (items) {
    return items
      .filter((item) => item.published)
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return SEED_PUBLICATIONS.filter((item) => item.published).sort(
      (a, b) => a.displayOrder - b.displayOrder
    );
  }

  const { data, error } = await supabase
    .from("publications")
    .select("*")
    .eq("published", true)
    .order("display_order", { ascending: true });

  if (error || !data) {
    if (error) {
      console.warn("[content] Falling back to seed publications:", error.message);
    }
    return SEED_PUBLICATIONS.filter((item) => item.published).sort(
      (a, b) => a.displayOrder - b.displayOrder
    );
  }

  return data.map(mapPublicationRow);
}

export async function getFeaturedProjects(
  items?: ProjectItem[]
): Promise<ProjectItem[]> {
  if (items) {
    return items
      .filter((item) => item.published && item.featured)
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return SEED_PROJECTS.filter((item) => item.published && item.featured).sort(
      (a, b) => a.displayOrder - b.displayOrder
    );
  }

  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("published", true)
    .eq("featured", true)
    .order("display_order", { ascending: true });

  if (error || !data) {
    if (error) {
      console.warn("[content] Falling back to seed projects:", error.message);
    }
    return SEED_PROJECTS.filter((item) => item.published && item.featured).sort(
      (a, b) => a.displayOrder - b.displayOrder
    );
  }

  return data.map(mapProjectRow);
}

export async function getAllProjects(
  items?: ProjectItem[]
): Promise<ProjectItem[]> {
  if (items) {
    return items
      .filter((item) => item.published)
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return SEED_PROJECTS.filter((item) => item.published).sort(
      (a, b) => a.displayOrder - b.displayOrder
    );
  }

  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("published", true)
    .order("display_order", { ascending: true });

  if (error || !data) {
    if (error) {
      console.warn("[content] Falling back to seed projects:", error.message);
    }
    return SEED_PROJECTS.filter((item) => item.published).sort(
      (a, b) => a.displayOrder - b.displayOrder
    );
  }

  return data.map(mapProjectRow);
}

export async function getExperiences(
  items?: ExperienceItem[]
): Promise<ExperienceItem[]> {
  if (items) {
    return items
      .filter((item) => item.published)
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return SEED_EXPERIENCES.filter((item) => item.published).sort(
      (a, b) => a.displayOrder - b.displayOrder
    );
  }

  const { data, error } = await supabase
    .from("experiences")
    .select("*")
    .eq("published", true)
    .order("display_order", { ascending: true });

  if (error || !data) {
    if (error) {
      console.warn("[content] Falling back to seed experiences:", error.message);
    }
    return SEED_EXPERIENCES.filter((item) => item.published).sort(
      (a, b) => a.displayOrder - b.displayOrder
    );
  }

  return data.map(mapExperienceRow);
}

export async function getEducation(
  items?: EducationItem[]
): Promise<EducationItem[]> {
  if (items) {
    return items
      .filter((item) => item.published)
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return SEED_EDUCATION.filter((item) => item.published).sort(
      (a, b) => a.displayOrder - b.displayOrder
    );
  }

  const { data, error } = await supabase
    .from("education")
    .select("*")
    .eq("published", true)
    .order("display_order", { ascending: true });

  if (error || !data) {
    if (error) {
      console.warn("[content] Falling back to seed education:", error.message);
    }
    return SEED_EDUCATION.filter((item) => item.published).sort(
      (a, b) => a.displayOrder - b.displayOrder
    );
  }

  return data.map(mapEducationRow);
}

export async function getCertifications(
  items?: CertificationItem[]
): Promise<CertificationItem[]> {
  if (items) {
    return items
      .filter((item) => item.published)
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return SEED_CERTIFICATIONS.filter((item) => item.published).sort(
      (a, b) => a.displayOrder - b.displayOrder
    );
  }

  const { data, error } = await supabase
    .from("certifications")
    .select("*")
    .eq("published", true)
    .order("display_order", { ascending: true });

  if (error || !data) {
    if (error) {
      console.warn(
        "[content] Falling back to seed certifications:",
        error.message
      );
    }
    return SEED_CERTIFICATIONS.filter((item) => item.published).sort(
      (a, b) => a.displayOrder - b.displayOrder
    );
  }

  return data.map(mapCertificationRow);
}

export async function getLanguages(
  items?: LanguageItem[]
): Promise<LanguageItem[]> {
  if (items) {
    return [...items].sort((a, b) => a.displayOrder - b.displayOrder);
  }

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return [...SEED_LANGUAGES].sort((a, b) => a.displayOrder - b.displayOrder);
  }

  const { data, error } = await supabase
    .from("languages")
    .select("*")
    .order("display_order", { ascending: true });

  if (error || !data) {
    if (error) {
      console.warn("[content] Falling back to seed languages:", error.message);
    }
    return [...SEED_LANGUAGES].sort((a, b) => a.displayOrder - b.displayOrder);
  }

  return data.map(mapLanguageRow);
}

export async function getSkillGroups(
  items?: SkillGroup[]
): Promise<SkillGroup[]> {
  if (items) {
    return [...items].sort((a, b) => a.displayOrder - b.displayOrder);
  }

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return [...SEED_SKILL_GROUPS].sort(
      (a, b) => a.displayOrder - b.displayOrder
    );
  }

  const { data, error } = await supabase
    .from("skill_groups")
    .select("*")
    .order("display_order", { ascending: true });

  if (error || !data) {
    if (error) {
      console.warn("[content] Falling back to seed skill_groups:", error.message);
    }
    return [...SEED_SKILL_GROUPS].sort(
      (a, b) => a.displayOrder - b.displayOrder
    );
  }

  return data.map(mapSkillGroupRow);
}

export async function getNotes(items?: NoteItem[]): Promise<NoteItem[]> {
  if (items) {
    return items
      .filter((item) => item.published)
      .sort((a, b) => b.date.localeCompare(a.date));
  }

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return SEED_NOTES.filter((item) => item.published).sort((a, b) =>
      b.date.localeCompare(a.date)
    );
  }

  const { data, error } = await supabase
    .from("notes")
    .select("*")
    .eq("published", true)
    .order("date", { ascending: false });

  if (error || !data) {
    if (error) {
      console.warn("[content] Falling back to seed notes:", error.message);
    }
    return SEED_NOTES.filter((item) => item.published).sort((a, b) =>
      b.date.localeCompare(a.date)
    );
  }

  return data.map(mapNoteRow);
}

export async function getNoteBySlug(
  slug: string,
  items?: NoteItem[]
): Promise<NoteItem | null> {
  if (items) {
    return items.find((item) => item.published && item.slug === slug) ?? null;
  }

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return (
      SEED_NOTES.find((item) => item.published && item.slug === slug) ?? null
    );
  }

  const { data, error } = await supabase
    .from("notes")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();

  if (error) {
    console.warn("[content] Falling back to seed note by slug:", error.message);
    return (
      SEED_NOTES.find((item) => item.published && item.slug === slug) ?? null
    );
  }

  return data ? mapNoteRow(data) : null;
}
