import type { EntryMetadata, EntryType, LocalizedString, UnifiedEntry } from "@/lib/content/types";
import { parseLocalizedField, parseTechStack, slugify } from "./form-helpers";
import {
  isValidEntryType,
  parseRelatedLinksFromFormData,
  parseThumbnailFrameFromFormData,
} from "./entry-payload";

export type PreviewViewMode =
  | "news"
  | "modal"
  | "project"
  | "research"
  | "honor"
  | "note";

export interface PreviewViewOption {
  mode: PreviewViewMode;
  label: string;
}

function currentUtcYearMonth(): string {
  const now = new Date();
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
}

function optionalText(value: FormDataEntryValue | null): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed || null;
}

function hasAnyLocale(value: LocalizedString): boolean {
  return Boolean(value.en || value.pt || value.es);
}

/**
 * Builds a live preview UnifiedEntry directly from the /admin/feed composer FormData.
 * Unlike buildEntryPayload(), never fails on blank titles so previews render from keystroke 1.
 */
export function buildPreviewEntry(
  formData: FormData,
  previewImageUrl: string | null,
  previewGalleryUrls: string[] = []
): UnifiedEntry {
  const rawType = String(formData.get("type") ?? "").trim();
  const type: EntryType = isValidEntryType(rawType) ? rawType : "milestone";

  const parsedTitle = parseLocalizedField(formData, "title");
  const title: LocalizedString = hasAnyLocale(parsedTitle)
    ? parsedTitle
    : { en: "Untitled Entry" };

  const summary = parseLocalizedField(formData, "summary");
  const date = optionalText(formData.get("date")) ?? currentUtcYearMonth();
  const year =
    optionalText(formData.get("year")) ??
    (date.length >= 4 ? date.slice(0, 4) : null);

  const url = optionalText(formData.get("url"));
  const showInNews = formData.get("show_in_news") === "on";
  const featured = formData.get("featured") === "on";
  const published = formData.get("published") === "on";

  let slug: string | null = null;
  const metadata: EntryMetadata = {};

  switch (type) {
    case "milestone":
    case "post": {
      metadata.category =
        optionalText(formData.get("meta_category")) ??
        (type === "post" ? "LinkedIn" : "Milestone");
      break;
    }
    case "research": {
      metadata.venue = optionalText(formData.get("meta_venue")) ?? "";
      const linkLabel = parseLocalizedField(formData, "meta_link_label");
      const badge = parseLocalizedField(formData, "meta_badge");
      if (hasAnyLocale(linkLabel)) metadata.linkLabel = linkLabel;
      if (hasAnyLocale(badge)) metadata.badge = badge;
      break;
    }
    case "project": {
      const category = parseLocalizedField(formData, "meta_project_category");
      metadata.category = hasAnyLocale(category) ? category : { en: "Project" };
      metadata.techStack = parseTechStack(
        String(formData.get("meta_tech_stack") ?? "")
      );
      break;
    }
    case "note": {
      const rawSlug = optionalText(formData.get("slug"));
      slug = slugify(rawSlug ?? title.en) || "draft-note";
      const topic = parseLocalizedField(formData, "meta_topic");
      const body = parseLocalizedField(formData, "meta_body");
      metadata.topic = hasAnyLocale(topic) ? topic : { en: "Note" };
      metadata.body = hasAnyLocale(body) ? body : summary;
      if (formData.get("ai_assisted") === "on") metadata.aiAssisted = true;
      break;
    }
    case "honor": {
      break;
    }
    case "certification": {
      metadata.issuer = optionalText(formData.get("meta_issuer")) ?? "";
      break;
    }
  }

  if (previewGalleryUrls.length > 0) {
    metadata.galleryImages = previewGalleryUrls;
  }

  const relatedLinks = parseRelatedLinksFromFormData(formData);
  if (relatedLinks.length > 0) {
    metadata.relatedLinks = relatedLinks;
  }

  const thumbnailFrame = parseThumbnailFrameFromFormData(formData);
  if (thumbnailFrame && previewImageUrl) {
    metadata.thumbnailFrame = thumbnailFrame;
  }

  return {
    id: optionalText(formData.get("id")) ?? "preview-draft",
    type,
    slug,
    date,
    year,
    title,
    summary,
    url,
    imageUrl: previewImageUrl,
    showInNews,
    featured,
    displayOrder: 1,
    published,
    metadata,
  };
}

export function getPreviewViewOptions(entry: UnifiedEntry): PreviewViewOption[] {
  switch (entry.type) {
    case "project":
      return entry.showInNews
        ? [
            { mode: "project", label: "Project Card" },
            { mode: "news", label: "Recent News" },
            { mode: "modal", label: "Story Modal" },
          ]
        : [{ mode: "project", label: "Project Card" }];
    case "research":
      return entry.showInNews
        ? [
            { mode: "research", label: "Research Card" },
            { mode: "news", label: "Recent News" },
            { mode: "modal", label: "Story Modal" },
          ]
        : [{ mode: "research", label: "Research Card" }];
    case "honor":
      return entry.showInNews
        ? [
            { mode: "honor", label: "Honor Row" },
            { mode: "news", label: "Recent News" },
            { mode: "modal", label: "Story Modal" },
          ]
        : [{ mode: "honor", label: "Honor Row" }];
    case "note":
      return entry.showInNews
        ? [
            { mode: "note", label: "Note Row" },
            { mode: "news", label: "Recent News" },
            { mode: "modal", label: "Story Modal" },
          ]
        : [{ mode: "note", label: "Note Row" }];
    case "milestone":
    case "post":
    case "certification":
      return [
        { mode: "news", label: "Recent News" },
        { mode: "modal", label: "Story Modal" },
      ];
  }
}
