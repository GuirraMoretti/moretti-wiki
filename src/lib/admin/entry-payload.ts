import { ENTRY_TYPES, type EntryType, type LocalizedString } from "@/lib/content/types";
import { parseLocalizedField, parseTechStack, slugify } from "./form-helpers";

export interface EntryDbPayload {
  type: EntryType;
  slug: string | null;
  date: string;
  year: string | null;
  title: LocalizedString;
  summary: LocalizedString;
  url: string | null;
  image_url: string | null;
  show_in_news: boolean;
  featured: boolean;
  published: boolean;
  metadata: Record<string, unknown>;
}

export type BuildEntryPayloadResult =
  | { ok: true; payload: EntryDbPayload }
  | { ok: false; error: string };

function currentUtcYearMonth(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

function normalizeOptionalString(value: FormDataEntryValue | null): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed || null;
}

export function isValidEntryType(value: string): value is EntryType {
  return (ENTRY_TYPES as readonly string[]).includes(value);
}

export function buildEntryPayload(
  formData: FormData,
  resolvedImageUrl: string | null,
  fallbackDate?: string
): BuildEntryPayloadResult {
  const rawType = String(formData.get("type") ?? "").trim();
  if (!isValidEntryType(rawType)) {
    return { ok: false, error: "Please select a valid entry type." };
  }

  const title = parseLocalizedField(formData, "title");
  if (!title.en) {
    return { ok: false, error: "English title is required." };
  }

  const summary = parseLocalizedField(formData, "summary");
  const dateInput = normalizeOptionalString(formData.get("date"));
  const date = dateInput ?? fallbackDate ?? currentUtcYearMonth();
  const year =
    normalizeOptionalString(formData.get("year")) ??
    (date.length >= 4 ? date.slice(0, 4) : null);

  const url = normalizeOptionalString(formData.get("url"));
  const showInNews = formData.get("show_in_news") === "on";
  const featured = formData.get("featured") === "on";
  const published = formData.get("published") === "on";

  let slug: string | null = null;
  const metadata: Record<string, unknown> = {};

  switch (rawType) {
    case "milestone":
    case "post": {
      const category = normalizeOptionalString(formData.get("meta_category"));
      metadata.category =
        category ?? (rawType === "post" ? "LinkedIn" : "Milestone");
      break;
    }
    case "research": {
      const venue = normalizeOptionalString(formData.get("meta_venue")) ?? "";
      const linkLabel = parseLocalizedField(formData, "meta_link_label");
      const badge = parseLocalizedField(formData, "meta_badge");
      metadata.venue = venue;
      if (linkLabel.en || linkLabel.pt || linkLabel.es) {
        metadata.link_label = linkLabel;
      }
      if (badge.en || badge.pt || badge.es) {
        metadata.badge = badge;
      }
      break;
    }
    case "project": {
      const category = parseLocalizedField(formData, "meta_project_category");
      const techStack = parseTechStack(
        String(formData.get("meta_tech_stack") ?? "")
      );
      metadata.category = category.en ? category : { en: "Project" };
      metadata.tech_stack = techStack;
      break;
    }
    case "note": {
      const rawSlug = normalizeOptionalString(formData.get("slug"));
      const computedSlug = slugify(rawSlug ?? title.en);
      if (!computedSlug) {
        return { ok: false, error: "A valid URL slug is required for notes." };
      }
      slug = computedSlug;
      const topic = parseLocalizedField(formData, "meta_topic");
      const body = parseLocalizedField(formData, "meta_body");
      metadata.topic = topic.en ? topic : { en: "Note" };
      metadata.body = body.en ? body : summary.en ? summary : title;
      break;
    }
    case "honor": {
      break;
    }
    case "certification": {
      const issuer = normalizeOptionalString(formData.get("meta_issuer")) ?? "";
      metadata.issuer = issuer;
      break;
    }
  }

  return {
    ok: true,
    payload: {
      type: rawType,
      slug,
      date,
      year,
      title,
      summary,
      url,
      image_url: resolvedImageUrl,
      show_in_news: showInNews,
      featured,
      published,
      metadata,
    },
  };
}
