import { notFound } from "next/navigation";
import { isValidLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import {
  getFeaturedProjects,
  getHonors,
  getPublications,
  getRecentNews,
  getSiteProfile,
} from "@/lib/content/repository";
import { buildProfileJsonLd, getSiteUrl, serializeJsonLd } from "@/lib/seo";
import { LandingIntro } from "@/components/landing/LandingIntro";
import { HonorsList } from "@/components/landing/HonorsList";
import { NewsList } from "@/components/landing/NewsList";
import { ResearchList } from "@/components/landing/ResearchList";
import { ProjectsList } from "@/components/landing/ProjectsList";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  const dictionary = getDictionary(locale);
  const [profile, honors, news, publications, featuredProjects] =
    await Promise.all([
      getSiteProfile(),
      getHonors(),
      getRecentNews(4),
      getPublications(),
      getFeaturedProjects(),
    ]);

  const selectedWork = featuredProjects.slice(0, 4);
  const jsonLd = buildProfileJsonLd(profile, locale, getSiteUrl());

  return (
    <div className="space-y-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      {/* 1. Hero (Bio + Open-to callout) */}
      <LandingIntro
        locale={locale}
        profile={profile}
        dictionary={dictionary}
      />

      {/* 2. Selected Work (top 4 professional systems in a 2x2 grid) */}
      <ProjectsList
        locale={locale}
        projects={selectedWork}
        dictionary={dictionary}
      />

      {/* 3. Research & Publications */}
      <ResearchList
        locale={locale}
        publications={publications}
        dictionary={dictionary}
      />

      {/* 4. Select Honors & Recent News (tighter side-by-side at the bottom) */}
      {(honors.length > 0 || news.length > 0) && (
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          <HonorsList
            locale={locale}
            honors={honors}
            dictionary={dictionary}
            compact
          />
          <NewsList
            locale={locale}
            news={news}
            dictionary={dictionary}
            compact
          />
        </div>
      )}
    </div>
  );
}
