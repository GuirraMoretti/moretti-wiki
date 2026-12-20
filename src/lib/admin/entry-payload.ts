import {
  ENTRY_TYPES,
  type EntryType,
  type LocalizedString,
  type RelatedLink,
  type ThumbnailFrame,
} from "@/lib/content/types";
import { normalizeThumbnailFrame } from "@/lib/content/thumbnail-frame";
import {
  parseLocalizedField,
  parseTechStack,
  sanitizeSafeUrl,
  slugify,
} from "./form-helpers";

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

export function parseRelatedLinksFromFormData(formData: FormData): RelatedLink[] {
  const labels = formData.getAll("related_link_label");
  const urls = formData.getAll("related_link_url");
  const count = Math.max(labels.length, urls.length);
  const result: RelatedLink[] = [];

  for (let i = 0; i < count; i++) {
    const urlVal = urls[i];
    const labelVal = labels[i];
    const rawUrl = typeof urlVal === "string" ? sanitizeSafeUrl(urlVal) : null;
    const rawLabel = typeof labelVal === "string" ? labelVal.trim() : "";
    if (rawUrl) {
      result.push({ label: rawLabel || "Link", url: rawUrl });
    }
  }
  return result;
}

export function parseThumbnailFrameFromFormData(
  formData: FormData
): ThumbnailFrame | undefined {
  const rawX = formData.get("thumbnail_frame_x");
  const rawY = formData.get("thumbnail_frame_y");
  const rawZoom = formData.get("thumbnail_frame_zoom");
  if (typeof rawX !== "string" || typeof rawY !== "string") return undefined;
  const x = Number(rawX);
  const y = Number(rawY);
  const zoom = typeof rawZoom === "string" ? Number(rawZoom) : 1;
  if (!Number.isFinite(x) || !Number.isFinite(y)) return undefined;
  return normalizeThumbnailFrame({
    x,
    y,
    zoom: Number.isFinite(zoom) ? zoom : 1,
  });
}

export function buildEntryPayload(
  formData: FormData,
  resolvedImageUrl: string | null,
  fallbackDate?: string,
  resolvedGalleryUrls?: string[]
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

  const url = sanitizeSafeUrl(normalizeOptionalString(formData.get("url")));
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
      if (formData.get("ai_assisted") === "on") metadata.ai_assisted = true;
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

  const galleryUrls =
    resolvedGalleryUrls ??
    formData
      .getAll("existing_gallery_url")
      .filter((v): v is string => typeof v === "string")
      .map((v) => v.trim())
      .filter(Boolean);
  if (galleryUrls.length > 0) {
    metadata.gallery_images = galleryUrls;
  }

  const relatedLinks = parseRelatedLinksFromFormData(formData);
  if (relatedLinks.length > 0) {
    metadata.related_links = relatedLinks;
  }

  const thumbnailFrame = parseThumbnailFrameFromFormData(formData);
  if (thumbnailFrame && resolvedImageUrl) {
    metadata.thumbnail_frame = thumbnailFrame;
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
