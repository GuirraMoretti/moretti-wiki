import { notFound } from "next/navigation";
import { isValidLocale } from "@/lib/i18n/config";
import {
  getDictionary,
  resolveLocalizedText,
} from "@/lib/i18n/dictionaries";
import { getPublications, getSiteProfile } from "@/lib/content/repository";
import { PageTitle } from "@/components/pages/PageTitle";
import { ResearchList } from "@/components/landing/ResearchList";
import { AboutBioContent } from "@/components/pages/AboutBioContent";

export default async function ResearchPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  const dictionary = getDictionary(locale);
  const [publications, profile] = await Promise.all([
    getPublications(),
    getSiteProfile(),
  ]);
  const intro = profile.researchIntro
    ? resolveLocalizedText(profile.researchIntro, locale).trim()
    : "";

  return (
    <div>
      <PageTitle
        title={dictionary.nav.research}
        subtitle={dictionary.pages.researchSubtitle}
      />
      {intro && (
        <div className="mb-10">
          <AboutBioContent content={intro} />
        </div>
      )}
      {publications.length === 0 ? (
        <p className="border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-sm text-[var(--color-muted)]">
          {dictionary.pages.emptyState}
        </p>
      ) : (
        <ResearchList
          locale={locale}
          publications={publications}
          dictionary={dictionary}
          showHeader={false}
        />
      )}
    </div>
  );
}
