import type { MetadataRoute } from "next";
import {
  ACTIVE_LOCALES,
  NAV_ITEMS,
  buildLocalizedHref,
} from "@/lib/i18n/config";
import { getBlogPosts } from "@/lib/content/repository";
import { getSiteUrl } from "@/lib/seo";

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const posts = await getBlogPosts();
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = ACTIVE_LOCALES.flatMap((locale) =>
    NAV_ITEMS.map((item) => ({
      url: `${siteUrl}${buildLocalizedHref(locale, item.segment)}`,
      lastModified: now,
      changeFrequency:
        item.key === "home" || item.key === "blog" ? "weekly" : "monthly",
      priority: item.key === "home" ? 1.0 : 0.8,
    }))
  );

  const blogEntries: MetadataRoute.Sitemap = ACTIVE_LOCALES.flatMap((locale) =>
    posts.map((post) => ({
      url: `${siteUrl}${buildLocalizedHref(locale, `/blog/${encodeURIComponent(post.slug)}`)}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    }))
  );

  return [...staticEntries, ...blogEntries];
}
