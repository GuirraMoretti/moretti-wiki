import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ACTIVE_LOCALES, isValidLocale } from "@/lib/i18n/config";
import {
  getDictionary,
  resolveLocalizedText,
} from "@/lib/i18n/dictionaries";
import {
  getBlogPostBySlug,
  getBlogPosts,
  getSiteProfile,
} from "@/lib/content/repository";
import {
  buildBlogPostingJsonLd,
  buildLocaleAlternates,
  getSiteUrl,
  serializeJsonLd,
  stripMarkdown,
} from "@/lib/seo";
import { safeBlogImageSrc } from "@/lib/blog/reading-time";
import { ArticleFocusReader } from "@/components/blog/ArticleFocusReader";

export const revalidate = 60;

export async function generateStaticParams() {
  const posts = await getBlogPosts();
  return ACTIVE_LOCALES.flatMap((locale) =>
    posts.map((post) => ({ locale, slug: post.slug }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) return {};

  const post = await getBlogPostBySlug(slug);
  if (!post) return {};

  const siteUrl = getSiteUrl();
  const title = resolveLocalizedText(post.title, locale).trim();
  const excerpt = stripMarkdown(resolveLocalizedText(post.excerpt, locale));
  const coverSrc = safeBlogImageSrc(post.imageUrl);
  const absoluteCover = coverSrc
    ? coverSrc.startsWith("http")
      ? coverSrc
      : `${siteUrl}${coverSrc}`
    : undefined;

  return {
    title,
    ...(excerpt ? { description: excerpt } : {}),
    alternates: buildLocaleAlternates(
      `/blog/${encodeURIComponent(post.slug)}`,
      locale,
      siteUrl
    ),
    openGraph: {
      type: "article",
      title,
      ...(excerpt ? { description: excerpt } : {}),
      ...(post.date ? { publishedTime: post.date } : {}),
      ...(absoluteCover ? { images: [{ url: absoluteCover }] } : {}),
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) notFound();

  const [post, profile] = await Promise.all([
    getBlogPostBySlug(slug),
    getSiteProfile(),
  ]);
  if (!post) notFound();

  const dictionary = getDictionary(locale);
  const jsonLd = buildBlogPostingJsonLd(post, profile, locale, getSiteUrl());

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <ArticleFocusReader
        locale={locale}
        post={post}
        profile={profile}
        dictionary={dictionary}
      />
    </>
  );
}
