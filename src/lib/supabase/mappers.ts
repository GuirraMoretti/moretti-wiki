import type {
  CertificationItem,
  EducationItem,
  EntryMetadata,
  EntryType,
  ExperienceItem,
  HonorItem,
  LanguageItem,
  LocalizedString,
  NewsItem,
  NoteItem,
  ProjectItem,
  PublicationItem,
  RelatedLink,
  SiteProfile,
  SkillGroup,
  ThumbnailFrame,
  UnifiedEntry,
} from "@/lib/content/types";
import { SEED_PROFILE } from "@/lib/content/seed";
import { ENTRY_TYPES } from "@/lib/content/types";
import { normalizeThumbnailFrame } from "@/lib/content/thumbnail-frame";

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

function toCleanStringArray(value: unknown): string[] {
  return toStringArray(value)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function mapProfileRow(row: Record<string, unknown>): SiteProfile {
  const alternateNames = toCleanStringArray(row.alternate_names);
  const affiliations = toCleanStringArray(row.affiliations);
  const knowsAbout = toCleanStringArray(row.knows_about);
  const sameAsUrls = toCleanStringArray(row.same_as_urls);

  return {
    fullName: String(row.full_name ?? ""),
    jobTitle: toOptionalString(row.job_title) ?? SEED_PROFILE.jobTitle,
    alternateNames:
      "alternate_names" in row && Array.isArray(row.alternate_names)
        ? alternateNames
        : SEED_PROFILE.alternateNames,
    affiliations:
      "affiliations" in row && Array.isArray(row.affiliations)
        ? affiliations
        : SEED_PROFILE.affiliations,
    knowsAbout:
      "knows_about" in row && Array.isArray(row.knows_about)
        ? knowsAbout
        : SEED_PROFILE.knowsAbout,
    headline: toLocalizedString(row.headline),
    bio: toLocalizedString(row.bio),
    extendedBio: toLocalizedString(row.extended_bio),
    callout: toLocalizedString(row.callout),
    email: String(row.email ?? ""),
    headshotUrl: toOptionalString(row.headshot_url) ?? null,
    cvPdfUrl: toOptionalString(row.cv_pdf_url) ?? null,
    linkedinUrl: String(row.linkedin_url ?? ""),
    githubUrl: String(row.github_url ?? ""),
    orcidUrl:
      "orcid_url" in row
        ? toOptionalString(row.orcid_url)
        : SEED_PROFILE.orcidUrl,
    scholarUrl:
      "scholar_url" in row
        ? toOptionalString(row.scholar_url)
        : SEED_PROFILE.scholarUrl,
    xUrl: toOptionalString(row.x_url),
    instagramUrl: toOptionalString(row.instagram_url),
    sameAsUrls:
      "same_as_urls" in row && Array.isArray(row.same_as_urls)
        ? sameAsUrls
        : [],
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

function toEntryType(value: unknown): EntryType {
  if (typeof value === "string" && (ENTRY_TYPES as readonly string[]).includes(value)) {
    return value as EntryType;
  }
  return "milestone";
}

function toRelatedLinks(value: unknown): RelatedLink[] {
  if (!Array.isArray(value)) return [];
  const links: RelatedLink[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;
    const url = typeof rec.url === "string" ? rec.url.trim() : "";
    const label = typeof rec.label === "string" ? rec.label.trim() : "";
    if (url) {
      links.push({ label: label || "Link", url });
    }
  }
  return links;
}

function toThumbnailFrame(value: unknown): ThumbnailFrame | undefined {
  if (!value || typeof value !== "object") return undefined;
  const rec = value as Record<string, unknown>;
  const x = typeof rec.x === "number" ? rec.x : Number(rec.x);
  const y = typeof rec.y === "number" ? rec.y : Number(rec.y);
  const zoom = typeof rec.zoom === "number" ? rec.zoom : Number(rec.zoom);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return undefined;
  return normalizeThumbnailFrame({
    x,
    y,
    zoom: Number.isFinite(zoom) ? zoom : 1,
  });
}

function mapEntryMetadata(raw: unknown): EntryMetadata {
  if (!raw || typeof raw !== "object") return {};
  const meta = raw as Record<string, unknown>;
  const result: EntryMetadata = {};

  if (typeof meta.category === "string" && meta.category.trim()) {
    result.category = meta.category.trim();
  } else if (meta.category && typeof meta.category === "object") {
    result.category = toLocalizedString(meta.category);
  }

  if (typeof meta.venue === "string" && meta.venue.trim()) {
    result.venue = meta.venue.trim();
  }

  const linkLabel = toOptionalLocalizedString(meta.link_label ?? meta.linkLabel);
  if (linkLabel) result.linkLabel = linkLabel;

  const badge = toOptionalLocalizedString(meta.badge);
  if (badge) result.badge = badge;

  const techStack = toStringArray(meta.tech_stack ?? meta.techStack);
  if (techStack.length > 0) result.techStack = techStack;

  const topic = toOptionalLocalizedString(meta.topic);
  if (topic) result.topic = topic;

  const body = toOptionalLocalizedString(meta.body);
  if (body) result.body = body;

  if (typeof meta.issuer === "string" && meta.issuer.trim()) {
    result.issuer = meta.issuer.trim();
  }

  const galleryImages = toStringArray(meta.gallery_images ?? meta.galleryImages)
    .map((u) => u.trim())
    .filter(Boolean);
  if (galleryImages.length > 0) result.galleryImages = galleryImages;

  const relatedLinks = toRelatedLinks(meta.related_links ?? meta.relatedLinks);
  if (relatedLinks.length > 0) result.relatedLinks = relatedLinks;

  const thumbnailFrame = toThumbnailFrame(
    meta.thumbnail_frame ?? meta.thumbnailFrame
  );
  if (thumbnailFrame) result.thumbnailFrame = thumbnailFrame;

  return result;
}

export function mapEntryRow(row: Record<string, unknown>): UnifiedEntry {
  return {
    id: String(row.id),
    type: toEntryType(row.type),
    slug: toOptionalString(row.slug) ?? null,
    date: String(row.date ?? ""),
    year: toOptionalString(row.year) ?? null,
    title: toLocalizedString(row.title),
    summary: toLocalizedString(row.summary),
    url: toOptionalString(row.url) ?? null,
    imageUrl: toOptionalString(row.image_url) ?? null,
    showInNews: Boolean(row.show_in_news),
    featured: Boolean(row.featured),
    displayOrder: Number(row.display_order ?? 0),
    published: Boolean(row.published),
    metadata: mapEntryMetadata(row.metadata),
  };
}

const DEFAULT_NEWS_CATEGORY: Record<EntryType, string> = {
  milestone: "Milestone",
  post: "LinkedIn",
  research: "Publication",
  project: "Project",
  note: "Note",
  honor: "Award",
  certification: "Certification",
};

function buildEntryRelatedLinks(
  entry: UnifiedEntry,
  resolvedUrl?: string
): RelatedLink[] {
  const links: RelatedLink[] = [];
  const seen = new Set<string>();

  const pushLink = (label: string, url?: string | null) => {
    const cleanUrl = url?.trim();
    if (!cleanUrl || seen.has(cleanUrl)) return;
    seen.add(cleanUrl);
    links.push({ label: label.trim() || "Link", url: cleanUrl });
  };

  for (const explicit of entry.metadata.relatedLinks ?? []) {
    pushLink(explicit.label, explicit.url);
  }

  if (entry.url?.trim()) {
    const lower = entry.url.toLowerCase();
    const defaultLabel =
      entry.metadata.linkLabel?.en ||
      (entry.type === "research"
        ? "Paper / Publication"
        : entry.type === "project"
          ? "Project"
          : lower.includes("linkedin.com") || lower.includes("lnkd.in")
            ? "LinkedIn Post"
            : lower.includes("github.com")
              ? "GitHub"
              : entry.type === "post"
                ? "Post"
                : "Reference");
    pushLink(defaultLabel, entry.url);
  }

  if (entry.type === "note" && entry.slug) {
    pushLink("Note", `/notes/${entry.slug}`);
  } else if (entry.type === "research") {
    pushLink("Research Section", "/research");
  } else if (entry.type === "project") {
    pushLink("Projects Section", "/projects");
  } else if (resolvedUrl && !seen.has(resolvedUrl)) {
    pushLink("Reference", resolvedUrl);
  }

  return links;
}

export function entryToNewsItem(entry: UnifiedEntry): NewsItem {
  const metaCategory =
    typeof entry.metadata.category === "string"
      ? entry.metadata.category
      : entry.metadata.category?.en;

  let resolvedUrl = entry.url ?? undefined;
  if (!resolvedUrl) {
    if (entry.type === "note" && entry.slug) {
      resolvedUrl = `/notes/${entry.slug}`;
    } else if (entry.type === "research") {
      resolvedUrl = "/research";
    } else if (entry.type === "project") {
      resolvedUrl = "/projects";
    }
  }

  const relatedLinks = buildEntryRelatedLinks(entry, resolvedUrl);

  return {
    id: entry.id,
    date: entry.date,
    category: metaCategory || DEFAULT_NEWS_CATEGORY[entry.type],
    featured: entry.featured,
    title: entry.title,
    summary: entry.summary.en ? entry.summary : entry.title,
    url: resolvedUrl,
    imageUrl: entry.imageUrl,
    thumbnailFrame: entry.metadata.thumbnailFrame,
    galleryImages: entry.metadata.galleryImages,
    relatedLinks: relatedLinks.length > 0 ? relatedLinks : undefined,
    published: entry.published,
  };
}

export function entryToPublication(entry: UnifiedEntry): PublicationItem {
  return {
    id: entry.id,
    venue: entry.metadata.venue ?? "",
    year: entry.year ?? entry.date.slice(0, 4),
    title: entry.title,
    summary: entry.summary,
    doiOrUrl: entry.url ?? undefined,
    linkLabel: entry.metadata.linkLabel,
    badge: entry.metadata.badge,
    imageUrl: entry.imageUrl,
    thumbnailFrame: entry.metadata.thumbnailFrame,
    displayOrder: entry.displayOrder,
    published: entry.published,
  };
}

export function entryToProject(entry: UnifiedEntry): ProjectItem {
  const category: LocalizedString =
    typeof entry.metadata.category === "string"
      ? { en: entry.metadata.category }
      : entry.metadata.category ?? { en: "Project" };

  return {
    id: entry.id,
    category,
    title: entry.title,
    summary: entry.summary,
    techStack: entry.metadata.techStack ?? [],
    url: entry.url ?? undefined,
    imageUrl: entry.imageUrl,
    thumbnailFrame: entry.metadata.thumbnailFrame,
    featured: entry.featured,
    displayOrder: entry.displayOrder,
    published: entry.published,
  };
}

export function entryToNote(entry: UnifiedEntry): NoteItem {
  return {
    id: entry.id,
    slug: entry.slug ?? entry.id,
    date: entry.date,
    topic: entry.metadata.topic ?? { en: "Note" },
    title: entry.title,
    excerpt: entry.summary,
    body: entry.metadata.body ?? entry.summary,
    published: entry.published,
  };
}

export function entryToHonor(entry: UnifiedEntry): HonorItem {
  return {
    id: entry.id,
    title: entry.title,
    note: entry.summary,
    year: entry.year ?? entry.date.slice(0, 4),
    url: entry.url ?? undefined,
    imageUrl: entry.imageUrl,
    thumbnailFrame: entry.metadata.thumbnailFrame,
    displayOrder: entry.displayOrder,
    published: entry.published,
  };
}

export function entryToCertification(entry: UnifiedEntry): CertificationItem {
  return {
    id: entry.id,
    name: entry.title,
    issuer: entry.metadata.issuer ?? entry.summary.en ?? "",
    year: entry.year ?? entry.date.slice(0, 4),
    displayOrder: entry.displayOrder,
    published: entry.published,
  };
}
