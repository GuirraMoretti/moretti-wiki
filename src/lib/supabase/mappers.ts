import type {
  CertificationItem,
  EducationItem,
  ExperienceItem,
  HonorItem,
  LanguageItem,
  LocalizedString,
  NewsItem,
  NoteItem,
  ProjectItem,
  PublicationItem,
  SiteProfile,
  SkillGroup,
} from "@/lib/content/types";

function toLocalizedString(value: unknown): LocalizedString {
  if (!value || typeof value !== "object") {
    return { en: "" };
  }
  const record = value as Record<string, unknown>;
  const result: LocalizedString = {
    en: typeof record.en === "string" ? record.en : "",
  };
  if (typeof record.pt === "string") result.pt = record.pt;
  if (typeof record.es === "string") result.es = record.es;
  return result;
}

function toOptionalLocalizedString(value: unknown): LocalizedString | undefined {
  if (!value || typeof value !== "object") return undefined;
  const localized = toLocalizedString(value);
  return localized.en || localized.pt || localized.es ? localized : undefined;
}

function toLocalizedArray(value: unknown): LocalizedString[] {
  if (!Array.isArray(value)) return [];
  return value.map((entry) => toLocalizedString(entry));
}

function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

function toOptionalString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value : undefined;
}

export function mapProfileRow(row: Record<string, unknown>): SiteProfile {
  return {
    fullName: String(row.full_name ?? ""),
    headline: toLocalizedString(row.headline),
    bio: toLocalizedString(row.bio),
    extendedBio: toLocalizedString(row.extended_bio),
    callout: toLocalizedString(row.callout),
    email: String(row.email ?? ""),
    headshotUrl: toOptionalString(row.headshot_url) ?? null,
    cvPdfUrl: toOptionalString(row.cv_pdf_url) ?? null,
    linkedinUrl: String(row.linkedin_url ?? ""),
    githubUrl: String(row.github_url ?? ""),
  };
}

export function mapHonorRow(row: Record<string, unknown>): HonorItem {
  return {
    id: String(row.id),
    title: toLocalizedString(row.title),
    note: toLocalizedString(row.note),
    year: String(row.year ?? ""),
    url: toOptionalString(row.url),
    imageUrl: toOptionalString(row.image_url) ?? null,
    displayOrder: Number(row.display_order ?? 0),
    published: Boolean(row.published),
  };
}

export function mapNewsRow(row: Record<string, unknown>): NewsItem {
  return {
    id: String(row.id),
    date: String(row.date ?? ""),
    category: toOptionalString(row.category) ?? "Update",
    featured: Boolean(row.featured),
    title: toLocalizedString(row.title),
    summary: toLocalizedString(row.summary),
    url: toOptionalString(row.url),
    imageUrl: toOptionalString(row.image_url) ?? null,
    published: Boolean(row.published),
  };
}

export function mapPublicationRow(
  row: Record<string, unknown>
): PublicationItem {
  return {
    id: String(row.id),
    venue: String(row.venue ?? ""),
    year: String(row.year ?? ""),
    title: toLocalizedString(row.title),
    summary: toLocalizedString(row.summary),
    doiOrUrl: toOptionalString(row.doi_or_url),
    linkLabel: toOptionalLocalizedString(row.link_label),
    badge: toOptionalLocalizedString(row.badge),
    imageUrl: toOptionalString(row.image_url) ?? null,
    displayOrder: Number(row.display_order ?? 0),
    published: Boolean(row.published),
  };
}

export function mapProjectRow(row: Record<string, unknown>): ProjectItem {
  return {
    id: String(row.id),
    category: toLocalizedString(row.category),
    title: toLocalizedString(row.title),
    summary: toLocalizedString(row.summary),
    techStack: toStringArray(row.tech_stack),
    url: toOptionalString(row.url),
    imageUrl: toOptionalString(row.image_url) ?? null,
    featured: Boolean(row.featured),
    displayOrder: Number(row.display_order ?? 0),
    published: Boolean(row.published),
  };
}

export function mapExperienceRow(row: Record<string, unknown>): ExperienceItem {
  return {
    id: String(row.id),
    role: toLocalizedString(row.role),
    organization: String(row.organization ?? ""),
    location: toLocalizedString(row.location),
    period: toLocalizedString(row.period),
    summary: toLocalizedString(row.summary),
    highlights: toLocalizedArray(row.highlights),
    displayOrder: Number(row.display_order ?? 0),
    published: Boolean(row.published),
  };
}

export function mapEducationRow(row: Record<string, unknown>): EducationItem {
  return {
    id: String(row.id),
    degree: toLocalizedString(row.degree),
    institution: String(row.institution ?? ""),
    period: String(row.period ?? ""),
    details: toLocalizedString(row.details),
    displayOrder: Number(row.display_order ?? 0),
    published: Boolean(row.published),
  };
}

export function mapCertificationRow(
  row: Record<string, unknown>
): CertificationItem {
  return {
    id: String(row.id),
    name: toLocalizedString(row.name),
    issuer: String(row.issuer ?? ""),
    year: String(row.year ?? ""),
    displayOrder: Number(row.display_order ?? 0),
    published: Boolean(row.published),
  };
}

export function mapLanguageRow(row: Record<string, unknown>): LanguageItem {
  return {
    id: String(row.id),
    name: toLocalizedString(row.name),
    level: toLocalizedString(row.level),
    displayOrder: Number(row.display_order ?? 0),
  };
}

export function mapSkillGroupRow(row: Record<string, unknown>): SkillGroup {
  return {
    id: String(row.id),
    category: toLocalizedString(row.category),
    items: toStringArray(row.items),
    displayOrder: Number(row.display_order ?? 0),
  };
}

export function mapNoteRow(row: Record<string, unknown>): NoteItem {
  return {
    id: String(row.id),
    slug: String(row.slug ?? ""),
    date: String(row.date ?? ""),
    topic: toLocalizedString(row.topic),
    title: toLocalizedString(row.title),
    excerpt: toLocalizedString(row.excerpt),
    body: toLocalizedString(row.body),
    published: Boolean(row.published),
  };
}
