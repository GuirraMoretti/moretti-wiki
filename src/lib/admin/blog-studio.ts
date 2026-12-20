import type {
  LocalizedString,
  ThumbnailFrame,
  UnifiedEntry,
} from "@/lib/content/types";
import { normalizeThumbnailFrame } from "@/lib/content/thumbnail-frame";
import { slugify } from "./form-helpers";

export type MarkdownToolbarAction =
  | "h2"
  | "h3"
  | "bold"
  | "italic"
  | "quote"
  | "inlineCode"
  | "codeBlock"
  | "list"
  | "link"
  | "image";

export interface MarkdownActionPayload {
  alt?: string;
  url?: string;
}

export interface MarkdownActionResult {
  nextText: string;
  nextSelectionStart: number;
  nextSelectionEnd: number;
}

export interface BlogDraftSnapshot {
  title: string;
  excerpt: string;
  topic: string;
  body: string;
  slug: string;
  date: string;
  featured: boolean;
  showInNews: boolean;
  aiAssisted?: boolean;
  savedAt: number;
}

export type BlogSaveIntent = "draft" | "publish";

export interface BuildBlogDraftInput {
  intent: BlogSaveIntent;
  title: string;
  excerpt: string;
  topic: string;
  body: string;
  slug: string;
  date: string;
  featured: boolean;
  showInNews: boolean;
  aiAssisted?: boolean;
  imageUrl: string | null;
  thumbnailFrame?: ThumbnailFrame;
  galleryImages?: string[];
  existingLocalized?: {
    title?: LocalizedString;
    summary?: LocalizedString;
    topic?: LocalizedString;
    body?: LocalizedString;
    relatedLinks?: UnifiedEntry["metadata"]["relatedLinks"];
  };
  randomSuffix?: string;
}

export interface BlogEntryDbPayload {
  type: "note";
  slug: string;
  date: string;
  year: string | null;
  title: LocalizedString;
  summary: LocalizedString;
  url: null;
  image_url: string | null;
  show_in_news: boolean;
  featured: boolean;
  published: boolean;
  metadata: Record<string, unknown>;
}

export type BuildBlogDraftResult =
  | { ok: true; payload: BlogEntryDbPayload }
  | { ok: false; error: string };

const LOCAL_DRAFT_PREFIX = "moretti_blog_studio_draft_v1:";

export function currentUtcYearMonth(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export function applyMarkdownAction(
  text: string,
  selectionStart: number,
  selectionEnd: number,
  action: MarkdownToolbarAction,
  payload?: MarkdownActionPayload
): MarkdownActionResult {
  const start = Math.max(0, Math.min(selectionStart, text.length));
  const end = Math.max(start, Math.min(selectionEnd, text.length));
  const before = text.slice(0, start);
  const selected = text.slice(start, end);
  const after = text.slice(end);

  const needsLeadingNewline =
    before.length > 0 && !before.endsWith("\n") ? "\n" : "";
  const needsDoubleNewline =
    before.length > 0
      ? before.endsWith("\n\n")
        ? ""
        : before.endsWith("\n")
          ? "\n"
          : "\n\n"
      : "";
  const needsTrailingNewline =
    after.length > 0 && !after.startsWith("\n") ? "\n" : "";

  const wrapInline = (
    prefix: string,
    suffix: string,
    placeholder: string
  ): MarkdownActionResult => {
    const inner = selected || placeholder;
    const inserted = `${prefix}${inner}${suffix}`;
    const nextText = `${before}${inserted}${after}`;
    const selStart = before.length + prefix.length;
    const selEnd = selStart + inner.length;
    return { nextText, nextSelectionStart: selStart, nextSelectionEnd: selEnd };
  };

  switch (action) {
    case "bold":
      return wrapInline("**", "**", "bold text");
    case "italic":
      return wrapInline("*", "*", "italic text");
    case "inlineCode":
      return wrapInline("`", "`", "code");
    case "h2": {
      const inner = selected || "Section heading";
      const prefix = `${needsDoubleNewline}## `;
      const nextText = `${before}${prefix}${inner}${needsTrailingNewline}${after}`;
      const selStart = before.length + prefix.length;
      return {
        nextText,
        nextSelectionStart: selStart,
        nextSelectionEnd: selStart + inner.length,
      };
    }
    case "h3": {
      const inner = selected || "Subheading";
      const prefix = `${needsDoubleNewline}### `;
      const nextText = `${before}${prefix}${inner}${needsTrailingNewline}${after}`;
      const selStart = before.length + prefix.length;
      return {
        nextText,
        nextSelectionStart: selStart,
        nextSelectionEnd: selStart + inner.length,
      };
    }
    case "quote": {
      const inner = selected || "Key takeaway or quote";
      const lines = inner
        .split("\n")
        .map((line) => (line.startsWith("> ") ? line : `> ${line}`))
        .join("\n");
      const prefix = needsDoubleNewline;
      const nextText = `${before}${prefix}${lines}${needsTrailingNewline}${after}`;
      const selStart = before.length + prefix.length;
      return {
        nextText,
        nextSelectionStart: selStart,
        nextSelectionEnd: selStart + lines.length,
      };
    }
    case "list": {
      const inner = selected || "List item";
      const lines = inner
        .split("\n")
        .map((line) => (line.startsWith("- ") ? line : `- ${line}`))
        .join("\n");
      const prefix = needsLeadingNewline;
      const nextText = `${before}${prefix}${lines}${needsTrailingNewline}${after}`;
      const selStart = before.length + prefix.length;
      return {
        nextText,
        nextSelectionStart: selStart,
        nextSelectionEnd: selStart + lines.length,
      };
    }
    case "codeBlock": {
      const inner = selected || "// code";
      const prefix = `${needsDoubleNewline}\`\`\`ts\n`;
      const suffix = `\n\`\`\`${needsTrailingNewline}`;
      const nextText = `${before}${prefix}${inner}${suffix}${after}`;
      const selStart = before.length + prefix.length;
      return {
        nextText,
        nextSelectionStart: selStart,
        nextSelectionEnd: selStart + inner.length,
      };
    }
    case "link": {
      const label = selected || "link text";
      const url = payload?.url?.trim() || "https://";
      const inserted = `[${label}](${url})`;
      const nextText = `${before}${inserted}${after}`;
      const urlStart = before.length + label.length + 3;
      return {
        nextText,
        nextSelectionStart: urlStart,
        nextSelectionEnd: urlStart + url.length,
      };
    }
    case "image": {
      const alt = (payload?.alt ?? selected).trim() || "Image caption";
      const url = payload?.url?.trim() || "/api/assets/blog/image.png";
      const prefix = needsDoubleNewline;
      const snippet = `![${alt}](${url})`;
      const suffix = needsTrailingNewline || "\n";
      const nextText = `${before}${prefix}${snippet}${suffix}${after}`;
      const caret = before.length + prefix.length + snippet.length + suffix.length;
      return {
        nextText,
        nextSelectionStart: caret,
        nextSelectionEnd: caret,
      };
    }
  }
}

export function countWords(markdown: string): number {
  const cleaned = markdown
    .replace(/```[\s\S]*?```/g, (block) =>
      block.replace(/^```[^\n]*\n?/, "").replace(/\n?```$/, "")
    )
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[`*_~>#-]/g, " ")
    .trim();

  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

export function getDraftStorageKey(postId: string | null): string {
  return `${LOCAL_DRAFT_PREFIX}${postId || "new"}`;
}

export function readLocalDraft(postId: string | null): BlogDraftSnapshot | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(getDraftStorageKey(postId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<BlogDraftSnapshot>;
    if (!parsed || typeof parsed !== "object") return null;
    if (typeof parsed.savedAt !== "number" || !Number.isFinite(parsed.savedAt)) {
      return null;
    }
    return {
      title: typeof parsed.title === "string" ? parsed.title : "",
      excerpt: typeof parsed.excerpt === "string" ? parsed.excerpt : "",
      topic: typeof parsed.topic === "string" ? parsed.topic : "",
      body: typeof parsed.body === "string" ? parsed.body : "",
      slug: typeof parsed.slug === "string" ? parsed.slug : "",
      date: typeof parsed.date === "string" ? parsed.date : currentUtcYearMonth(),
      featured: Boolean(parsed.featured),
      showInNews: Boolean(parsed.showInNews),
      ...(parsed.aiAssisted === true ? { aiAssisted: true } : {}),
      savedAt: parsed.savedAt,
    };
  } catch {
    return null;
  }
}

export function writeLocalDraft(
  postId: string | null,
  snapshot: BlogDraftSnapshot
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      getDraftStorageKey(postId),
      JSON.stringify(snapshot)
    );
  } catch {
    // Ignore quota or private-mode errors silently.
  }
}

export function clearLocalDraft(postId: string | null): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(getDraftStorageKey(postId));
  } catch {
    // Ignore storage access errors.
  }
}

function mergeEnglishLocalized(
  enValue: string,
  existing?: LocalizedString
): LocalizedString {
  const result: LocalizedString = { en: enValue };
  if (existing?.pt) result.pt = existing.pt;
  if (existing?.es) result.es = existing.es;
  return result;
}

export function buildBlogDraftPayload(
  input: BuildBlogDraftInput
): BuildBlogDraftResult {
  const rawTitle = input.title.trim();
  const rawBody = input.body.trim();
  const rawExcerpt = input.excerpt.trim();
  const rawTopic = input.topic.trim();
  const rawSlug = input.slug.trim();
  const date = input.date.trim() || currentUtcYearMonth();
  const year = date.length >= 4 ? date.slice(0, 4) : null;

  if (input.intent === "publish") {
    if (!rawTitle) {
      return {
        ok: false,
        error: "Add an article title before publishing (or Save Draft).",
      };
    }
    if (!rawBody) {
      return {
        ok: false,
        error: "Write some article content before publishing (or Save Draft).",
      };
    }
  }

  const effectiveTitle = rawTitle || "Untitled Draft";
  const suffix =
    input.randomSuffix ?? Math.random().toString(36).slice(2, 7);

  let computedSlug = slugify(rawSlug || rawTitle);
  if (!computedSlug) {
    computedSlug = `draft-${suffix}`;
  } else if (
    input.intent === "draft" &&
    !rawSlug &&
    effectiveTitle === "Untitled Draft"
  ) {
    computedSlug = `draft-${suffix}`;
  }

  const title = mergeEnglishLocalized(
    effectiveTitle,
    input.existingLocalized?.title
  );
  const summary = mergeEnglishLocalized(
    rawExcerpt,
    input.existingLocalized?.summary
  );
  const topic = mergeEnglishLocalized(
    rawTopic || "Writing",
    input.existingLocalized?.topic
  );
  const body = mergeEnglishLocalized(
    input.body,
    input.existingLocalized?.body
  );

  const metadata: Record<string, unknown> = {
    topic,
    body,
  };

  const uniqueGallery = Array.from(
    new Set((input.galleryImages ?? []).map((u) => u.trim()).filter(Boolean))
  );
  if (uniqueGallery.length > 0) {
    metadata.gallery_images = uniqueGallery;
  }

  if (
    input.existingLocalized?.relatedLinks &&
    input.existingLocalized.relatedLinks.length > 0
  ) {
    metadata.related_links = input.existingLocalized.relatedLinks;
  }

  if (input.thumbnailFrame && input.imageUrl) {
    metadata.thumbnail_frame = normalizeThumbnailFrame(input.thumbnailFrame);
  }

  if (input.aiAssisted) {
    metadata.ai_assisted = true;
  }

  return {
    ok: true,
    payload: {
      type: "note",
      slug: computedSlug,
      date,
      year,
      title,
      summary,
      url: null,
      image_url: input.imageUrl,
      show_in_news: input.showInNews,
      featured: input.featured,
      published: input.intent === "publish",
      metadata,
    },
  };
}
