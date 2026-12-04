import type { NewsItem } from "./types";

export type HomePerspective = "all" | "builder" | "research";

const RESEARCH_KEYWORDS = [
  "publication",
  "research",
  "conference",
  "academic",
  "paper",
  "poster",
  "thesis",
  "award",
  "honor",
  "honors",
  "ihc",
  "reic",
  "wesaac",
  "sbc",
  "ufc",
  "cádiz",
  "cadiz",
  "pesquisa",
  "investigación",
];

const BUILDER_KEYWORDS = [
  "project",
  "product",
  "career",
  "engineering",
  "ai",
  "launch",
  "pilot",
  "saas",
  "lia",
  "abc fitness",
  "slack",
  "pipeline",
  "certification",
  "certificação",
];

/**
 * Classifies a news/momentum entry into its primary track ("builder" | "research")
 * so the Home perspective lens can filter streaks deterministically.
 */
export function classifyNewsPerspective(
  item: Pick<NewsItem, "category" | "title" | "summary" | "url">
): "builder" | "research" {
  const category = (item.category ?? "").toLowerCase().trim();

  if (
    category === "publication" ||
    category === "research" ||
    category === "conference" ||
    category === "academic" ||
    category === "award"
  ) {
    return "research";
  }

  if (
    category === "project" ||
    category === "product" ||
    category === "career" ||
    category === "engineering" ||
    category === "certification"
  ) {
    return "builder";
  }

  const haystack = [
    category,
    item.title.en ?? "",
    item.summary.en ?? "",
    item.url ?? "",
  ]
    .join(" ")
    .toLowerCase();

  let researchScore = 0;
  for (const kw of RESEARCH_KEYWORDS) {
    if (haystack.includes(kw)) researchScore += 1;
  }

  let builderScore = 0;
  for (const kw of BUILDER_KEYWORDS) {
    if (haystack.includes(kw)) builderScore += 1;
  }

  if (researchScore > builderScore) return "research";
  if (builderScore > researchScore) return "builder";

  // Default to research if URL points to /research or DOI, else builder
  if (
    haystack.includes("/research") ||
    haystack.includes("doi.org") ||
    haystack.includes("repositorio")
  ) {
    return "research";
  }

  return "builder";
}

export function matchesPerspective(
  item: Pick<NewsItem, "category" | "title" | "summary" | "url">,
  lens: HomePerspective
): boolean {
  if (lens === "all") return true;
  return classifyNewsPerspective(item) === lens;
}
