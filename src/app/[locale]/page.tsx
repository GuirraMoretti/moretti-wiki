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
  const [profile, honors, news, publications, projects] = await Promise.all([
    getSiteProfile(),
    getHonors(),
    getRecentNews(4),
    getPublications(),
    getFeaturedProjects(),
  ]);

  const jsonLd = buildProfileJsonLd(profile, locale, getSiteUrl());

  return (
    <div className="space-y-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <LandingIntro
        locale={locale}
        profile={profile}
        dictionary={dictionary}
      />
      <HonorsList locale={locale} honors={honors} dictionary={dictionary} />
      <NewsList locale={locale} news={news} dictionary={dictionary} />
      <ResearchList
        locale={locale}
        publications={publications}
        dictionary={dictionary}
      />
      <ProjectsList
        locale={locale}
        projects={projects}
        dictionary={dictionary}
      />
    </div>
  );
}
