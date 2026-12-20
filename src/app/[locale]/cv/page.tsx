import { notFound } from "next/navigation";
import { sectionMetadata } from "@/lib/page-metadata";
import { ArrowUpRight, FileText } from "lucide-react";
import { isValidLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getSiteProfile } from "@/lib/content/repository";

export const generateMetadata = sectionMetadata(
  "cv",
  "/cv",
  "cvSubtitle"
);

export default async function CvPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  const dictionary = getDictionary(locale);
  const profile = await getSiteProfile();
  const hasPdf = Boolean(profile.cvPdfUrl);

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-4 border-b-2 border-[var(--color-border)] pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--color-heading)]">
            {dictionary.nav.cv}
          </h1>
          <p className="mt-1.5 text-base text-[var(--color-muted)]">
            {dictionary.pages.cvSubtitle}
          </p>
        </div>

        {hasPdf && (
          <a
            href="/resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-primary-hover)]"
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            <span>{dictionary.pages.downloadPdf}</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        )}
      </header>

      {hasPdf ? (
        <div className="border border-[var(--color-border)] bg-[var(--color-surface)]">
          <iframe
            src="/resume.pdf"
            title={dictionary.nav.cv}
            className="h-[82vh] min-h-[720px] w-full"
          />
        </div>
      ) : (
        <div className="border border-[var(--color-border)] bg-[var(--color-surface)] p-10 text-center text-sm text-[var(--color-muted)]">
          {dictionary.pages.emptyState}
        </div>
      )}
    </div>
  );
}
