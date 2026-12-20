import { notFound } from "next/navigation";
import { sectionMetadata } from "@/lib/page-metadata";
import { isValidLocale } from "@/lib/i18n/config";
import {
  getDictionary,
  resolveLocalizedText,
} from "@/lib/i18n/dictionaries";
import { getSiteProfile } from "@/lib/content/repository";
import { PageTitle } from "@/components/pages/PageTitle";
import { AboutBioContent } from "@/components/pages/AboutBioContent";

export const generateMetadata = sectionMetadata(
  "about",
  "/about",
  "aboutSubtitle"
);

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  const dictionary = getDictionary(locale);
  const profile = await getSiteProfile();
  const extendedBio = resolveLocalizedText(profile.extendedBio, locale);

  return (
    <div>
      <PageTitle
        title={dictionary.nav.about}
        subtitle={dictionary.pages.aboutSubtitle}
      />

      {extendedBio ? (
        <AboutBioContent content={extendedBio} />
      ) : (
        <p className="border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-sm text-[var(--color-muted)]">
          {dictionary.pages.emptyState}
        </p>
      )}
    </div>
  );
}
