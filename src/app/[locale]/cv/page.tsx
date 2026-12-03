import { notFound } from "next/navigation";
import { isValidLocale } from "@/lib/i18n/config";
import {
  getDictionary,
  resolveLocalizedText,
} from "@/lib/i18n/dictionaries";
import {
  getCertifications,
  getEducation,
  getExperiences,
  getHonors,
  getLanguages,
  getSiteProfile,
  getSkillGroups,
} from "@/lib/content/repository";
import { SectionHeader } from "@/components/landing/SectionHeader";
import { CvPrintButton } from "@/components/pages/CvPrintButton";
import { CardLink } from "@/components/shared/CardLink";

export default async function CvPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  const dictionary = getDictionary(locale);
  const [
    profile,
    experiences,
    education,
    honors,
    certifications,
    languages,
    skillGroups,
  ] = await Promise.all([
    getSiteProfile(),
    getExperiences(),
    getEducation(),
    getHonors(),
    getCertifications(),
    getLanguages(),
    getSkillGroups(),
  ]);

  return (
    <div className="space-y-12">
      <header className="flex flex-col justify-between gap-4 border-b-2 border-[var(--color-border)] pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[var(--color-heading)]">
            {dictionary.nav.cv}
          </h1>
          <p className="mt-1.5 text-base text-[var(--color-muted)]">
            {dictionary.pages.cvSubtitle}
          </p>
        </div>

        <CvPrintButton
          cvPdfUrl={profile.cvPdfUrl ? "/resume.pdf" : null}
          downloadLabel={dictionary.pages.downloadPdf}
          printLabel={dictionary.pages.printCv}
        />
      </header>

      <section>
        <SectionHeader title={dictionary.pages.experience} />
        <div className="divide-y divide-[var(--color-border)] border-t border-b border-[var(--color-border)]">
          {experiences.map((exp) => (
            <article
              key={exp.id}
              className="flex flex-col gap-2 py-5 md:flex-row md:gap-10"
            >
              <div className="w-44 shrink-0">
                <p className="font-mono text-sm text-[var(--color-muted)]">
                  {resolveLocalizedText(exp.period, locale)}
                </p>
                <p className="text-xs text-[var(--color-muted)]">
                  {resolveLocalizedText(exp.location, locale)}
                </p>
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-base font-bold text-[var(--color-heading)]">
                  {resolveLocalizedText(exp.role, locale)}{" "}
                  <span className="font-medium text-[var(--color-primary)]">
                    · {exp.organization}
                  </span>
                </h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-[var(--color-text)]">
                  {exp.highlights.map((h, i) => (
                    <li key={i}>{resolveLocalizedText(h, locale)}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section>
        <SectionHeader title={dictionary.pages.education} />
        <div className="space-y-4">
          {education.map((edu) => (
            <div
              key={edu.id}
              className="flex flex-col gap-2 border border-[var(--color-border)] p-5 md:flex-row md:gap-10"
            >
              <div className="w-44 shrink-0 font-mono text-sm text-[var(--color-muted)]">
                {edu.period}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-bold text-[var(--color-heading)]">
                  {resolveLocalizedText(edu.degree, locale)}
                </h3>
                <p className="text-sm font-medium text-[var(--color-primary)]">
                  {edu.institution}
                </p>
                <p className="mt-1.5 text-sm text-[var(--color-text)]">
                  {resolveLocalizedText(edu.details, locale)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <SectionHeader title={dictionary.pages.honors} />
        <ul className="divide-y divide-[var(--color-border)] border-t border-b border-[var(--color-border)]">
          {honors.map((honor) => (
            <li key={honor.id}>
              <CardLink
                href={honor.url}
                locale={locale}
                className="group flex flex-col justify-between gap-1 px-2 py-3.5 transition-colors hover:bg-[var(--color-surface)] sm:flex-row sm:items-baseline sm:gap-6"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-[var(--color-heading)] group-hover:text-[var(--color-primary)]">
                    {resolveLocalizedText(honor.title, locale)}
                  </p>
                  <p className="text-sm text-[var(--color-muted)]">
                    {resolveLocalizedText(honor.note, locale)}
                  </p>
                </div>
                <span className="shrink-0 font-mono text-sm text-[var(--color-muted)]">
                  {honor.year}
                </span>
              </CardLink>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
        <section>
          <SectionHeader title={dictionary.pages.certifications} />
          <ul className="divide-y divide-[var(--color-border)] border-t border-b border-[var(--color-border)]">
            {certifications.map((cert) => (
              <li
                key={cert.id}
                className="flex items-baseline justify-between gap-4 py-3 text-sm"
              >
                <div>
                  <p className="font-medium text-[var(--color-heading)]">
                    {resolveLocalizedText(cert.name, locale)}
                  </p>
                  <p className="text-xs text-[var(--color-muted)]">
                    {cert.issuer}
                  </p>
                </div>
                <span className="shrink-0 font-mono text-xs text-[var(--color-muted)]">
                  {cert.year}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <SectionHeader title={dictionary.pages.languages} />
          <ul className="divide-y divide-[var(--color-border)] border-t border-b border-[var(--color-border)]">
            {languages.map((lang) => (
              <li
                key={lang.id}
                className="flex items-baseline justify-between gap-4 py-3 text-sm"
              >
                <span className="font-semibold text-[var(--color-heading)]">
                  {resolveLocalizedText(lang.name, locale)}
                </span>
                <span className="text-[var(--color-muted)]">
                  {resolveLocalizedText(lang.level, locale)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section>
        <SectionHeader title={dictionary.pages.skills} />
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {skillGroups.map((group) => (
            <div
              key={group.id}
              className="border border-[var(--color-border)] p-5"
            >
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-primary)]">
                {resolveLocalizedText(group.category, locale)}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-text)]">
                {group.items.join(" · ")}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
