import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getBlogPosts } from "@/lib/content/repository";
import { buildLocaleAlternates, getSiteUrl } from "@/lib/seo";
import { PageTitle } from "@/components/pages/PageTitle";
import { BlogBoard } from "@/components/blog/BlogBoard";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const dictionary = getDictionary(locale);

  return {
    title: dictionary.nav.blog,
    description: dictionary.blog.subtitle,
    alternates: buildLocaleAlternates("/blog", locale, getSiteUrl()),
  };
}

export default async function BlogPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  const dictionary = getDictionary(locale);
  const posts = await getBlogPosts();

  return (
    <div>
      <PageTitle
        title={dictionary.nav.blog}
        subtitle={dictionary.blog.subtitle}
      />
      <BlogBoard locale={locale} posts={posts} dictionary={dictionary} />
    </div>
  );
}
