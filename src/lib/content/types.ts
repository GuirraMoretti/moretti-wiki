import type { Locale } from "@/lib/i18n/config";

export type LocalizedString = Partial<Record<Locale, string>> & {
  en: string;
};

export interface SiteProfile {
  fullName: string;
  jobTitle?: string;
  alternateNames?: string[];
  affiliations?: string[];
  knowsAbout?: string[];
  headline: LocalizedString;
  bio: LocalizedString;
  extendedBio: LocalizedString;
  researchIntro?: LocalizedString;
  callout: LocalizedString;
  email: string;
  calendarUrl?: string | null;
  headshotUrl: string | null;
  cvPdfUrl: string | null;
  linkedinUrl: string;
  githubUrl: string;
  orcidUrl?: string;
  scholarUrl?: string;
  sameAsUrls?: string[];
}

export const DEFAULT_CALENDAR_URL =
  "https://calendar.app.google/2ze78X6m42MeNhSL9";

export const EMPTY_PROFILE: SiteProfile = {
  fullName: "",
  headline: { en: "" },
  bio: { en: "" },
  extendedBio: { en: "" },
  researchIntro: { en: "" },
  callout: { en: "" },
  email: "",
  headshotUrl: null,
  cvPdfUrl: null,
  linkedinUrl: "",
  githubUrl: "",
  alternateNames: [],
  affiliations: [],
  knowsAbout: [],
  sameAsUrls: [],
};

export interface HonorItem {
  id: string;
  title: LocalizedString;
  note: LocalizedString;
  year: string;
  url?: string;
  imageUrl?: string | null;
  thumbnailFrame?: ThumbnailFrame;
  displayOrder: number;
  published: boolean;
}

export interface RelatedLink {
  label: string;
  url: string;
}

export interface ThumbnailFrame {
  /** Horizontal focal point percentage (0 = left, 50 = center, 100 = right) */
  x: number;
  /** Vertical focal point percentage (0 = top, 50 = center, 100 = bottom) */
  y: number;
  /** Non-destructive zoom factor (1.0 - 3.0) */
  zoom: number;
}

export interface NewsItem {
  id: string;
  date: string;
  category?: string;
  featured?: boolean;
  title: LocalizedString;
  summary: LocalizedString;
  url?: string;
  imageUrl?: string | null;
  thumbnailFrame?: ThumbnailFrame;
  galleryImages?: string[];
  relatedLinks?: RelatedLink[];
  published: boolean;
}

export interface PublicationItem {
  id: string;
  venue: string;
  year: string;
  title: LocalizedString;
  summary: LocalizedString;
  doiOrUrl?: string;
  linkLabel?: LocalizedString;
  badge?: LocalizedString;
  imageUrl?: string | null;
  thumbnailFrame?: ThumbnailFrame;
  displayOrder: number;
  published: boolean;
}

export interface ProjectItem {
  id: string;
  category: LocalizedString;
  title: LocalizedString;
  summary: LocalizedString;
  techStack: string[];
  url?: string;
  imageUrl?: string | null;
  thumbnailFrame?: ThumbnailFrame;
  featured: boolean;
  displayOrder: number;
  published: boolean;
}

export interface ExperienceItem {
  id: string;
  role: LocalizedString;
  organization: string;
  location: LocalizedString;
  period: LocalizedString;
  summary: LocalizedString;
  highlights: LocalizedString[];
  displayOrder: number;
  published: boolean;
}

export interface EducationItem {
  id: string;
  degree: LocalizedString;
  institution: string;
  period: string;
  details: LocalizedString;
  displayOrder: number;
  published: boolean;
}

export interface CertificationItem {
  id: string;
  name: LocalizedString;
  issuer: string;
  year: string;
  displayOrder: number;
  published: boolean;
}

export interface LanguageItem {
  id: string;
  name: LocalizedString;
  level: LocalizedString;
  displayOrder: number;
}

export interface SkillGroup {
  id: string;
  category: LocalizedString;
  items: string[];
  displayOrder: number;
}

export interface NoteItem {
  id: string;
  slug: string;
  date: string;
  topic: LocalizedString;
  title: LocalizedString;
  excerpt: LocalizedString;
  body: LocalizedString;
  featured?: boolean;
  imageUrl?: string | null;
  thumbnailFrame?: ThumbnailFrame;
  galleryImages?: string[];
  relatedLinks?: RelatedLink[];
  aiAssisted?: boolean;
  published: boolean;
}

export type BlogPost = NoteItem;

export const ENTRY_TYPES = [
  "milestone",
  "post",
  "research",
  "project",
  "note",
  "honor",
  "certification",
] as const;

export type EntryType = (typeof ENTRY_TYPES)[number];

export interface EntryMetadata {
  category?: string | LocalizedString;
  venue?: string;
  linkLabel?: LocalizedString;
  badge?: LocalizedString;
  techStack?: string[];
  topic?: LocalizedString;
  body?: LocalizedString;
  issuer?: string;
  galleryImages?: string[];
  relatedLinks?: RelatedLink[];
  thumbnailFrame?: ThumbnailFrame;
  aiAssisted?: boolean;
}

export interface UnifiedEntry {
  id: string;
  type: EntryType;
  slug: string | null;
  date: string;
  year: string | null;
  title: LocalizedString;
  summary: LocalizedString;
  url: string | null;
  imageUrl: string | null;
  showInNews: boolean;
  featured: boolean;
  displayOrder: number;
  published: boolean;
  metadata: EntryMetadata;
}
