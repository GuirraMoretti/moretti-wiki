import type { LocalizedString } from "@/lib/content/types";

export type CrossPostKind = "publication" | "project" | "note" | "honor";

export interface CrossPostInput {
  kind: CrossPostKind;
  title: LocalizedString;
  summary?: LocalizedString | null;
  url?: string | null;
  slug?: string;
  date?: string;
  imageUrl?: string | null;
  published: boolean;
}

export interface CrossPostNewsInsert {
  date: string;
  category: string;
  featured: boolean;
  title: LocalizedString;
  summary: LocalizedString;
  url: string;
  image_url: string | null;
  published: boolean;
}

const KIND_CATEGORY: Record<CrossPostKind, string> = {
  publication: "Publication",
  project: "Project",
  note: "Note",
  honor: "Award",
};

const KIND_FALLBACK_URL: Record<CrossPostKind, string> = {
  publication: "/research",
  project: "/projects",
  note: "/notes",
  honor: "/cv",
};

export function getCurrentYearMonth(now: Date = new Date()): string {
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export function buildCrossPostNewsPayload(
  input: CrossPostInput,
  now: Date = new Date()
): CrossPostNewsInsert {
  const date = input.date?.trim() || getCurrentYearMonth(now);

  const summary: LocalizedString =
    input.summary && input.summary.en.trim()
      ? input.summary
      : input.title;

  let url = input.url?.trim() || "";
  if (!url) {
    url =
      input.kind === "note" && input.slug
        ? `/notes/${input.slug}`
        : KIND_FALLBACK_URL[input.kind];
  }

  return {
    date,
    category: KIND_CATEGORY[input.kind],
    featured: false,
    title: input.title,
    summary,
    url,
    image_url: input.imageUrl ?? null,
    published: input.published,
  };
}
