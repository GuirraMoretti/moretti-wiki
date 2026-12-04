import type { MetadataRoute } from "next";
import {
  ACTIVE_LOCALES,
  NAV_ITEMS,
  buildLocalizedHref,
} from "@/lib/i18n/config";
import { getNotes } from "@/lib/content/repository";
import { getSiteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const notes = await getNotes();
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = ACTIVE_LOCALES.flatMap((locale) =>
    NAV_ITEMS.map((item) => ({
      url: `${siteUrl}${buildLocalizedHref(locale, item.segment)}`,
      lastModified: now,
      changeFrequency: item.key === "home" ? "weekly" : "monthly",
      priority: item.key === "home" ? 1.0 : 0.8,
    }))
  );

  const noteEntries: MetadataRoute.Sitemap = ACTIVE_LOCALES.flatMap((locale) =>
    notes.map((note) => ({
      url: `${siteUrl}${buildLocalizedHref(locale, `/notes/${note.slug}`)}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    }))
  );

  return [...staticEntries, ...noteEntries];
}
