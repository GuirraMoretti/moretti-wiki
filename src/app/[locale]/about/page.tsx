import { notFound } from "next/navigation";
import { isValidLocale } from "@/lib/i18n/config";
import {
  getDictionary,
  resolveLocalizedText,
} from "@/lib/i18n/dictionaries";
import {
  getEducation,
  getExperiences,
  getSiteProfile,
  getSkillGroups,
} from "@/lib/content/repository";
import { PageTitle } from "@/components/pages/PageTitle";
import { SectionHeader } from "@/components/landing/SectionHeader";

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  const dictionary = getDictionary(locale);
  const [profile, experiences, education, skillGroups] = await Promise.all([
    getSiteProfile(),
    getExperiences(),
    getEducation(),
    getSkillGroups(),
  ]);

  const paragraphs = resolveLocalizedText(profile.extendedBio, locale)
    .split(/\n\n+/)
    .filter(Boolean);

  return (
    <div className="space-y-14">
      <div>
        <PageTitle
          title={dictionary.nav.about}
          subtitle={dictionary.pages.aboutSubtitle}
        />

        <div className="max-w-[780px] space-y-4 text-[16px] leading-[1.75] text-[var(--color-text)]">
          {paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      </div>

      {experiences.length > 0 && (
        <section>
          <SectionHeader title={dictionary.pages.experience} />
          <div className="divide-y divide-[var(--color-border)] border-t border-b border-[var(--color-border)]">
            {experiences.map((exp) => (
              <article
                key={exp.id}
                className="flex flex-col gap-3 py-6 md:flex-row md:gap-10"
              >
                <div className="w-44 shrink-0">
                  <p className="font-mono text-sm font-medium text-[var(--color-muted)]">
                    {resolveLocalizedText(exp.period, locale)}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                    {resolveLocalizedText(exp.location, locale)}
                  </p>
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-bold text-[var(--color-heading)]">
                    {resolveLocalizedText(exp.role, locale)}{" "}
                    <span className="font-medium text-[var(--color-primary)]">
                      · {exp.organization}
                    </span>
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-text)]">
                    {resolveLocalizedText(exp.summary, locale)}
                  </p>
                  {exp.highlights.length > 0 && (
                    <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[var(--color-text)]">
                      {exp.highlights.map((h, i) => (
                        <li key={i}>{resolveLocalizedText(h, locale)}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {education.length > 0 && (
        <section>
          <SectionHeader title={dictionary.pages.education} />
          <div className="space-y-4">
            {education.map((edu) => (
              <article
                key={edu.id}
                className="flex flex-col gap-2 border border-[var(--color-border)] bg-white p-6 md:flex-row md:gap-10"
              >
                <div className="w-44 shrink-0 font-mono text-sm text-[var(--color-muted)]">
                  {edu.period}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-bold text-[var(--color-heading)]">
                    {resolveLocalizedText(edu.degree, locale)}
                  </h3>
                  <p className="mt-0.5 text-sm font-medium text-[var(--color-primary)]">
                    {edu.institution}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--color-text)]">
                    {resolveLocalizedText(edu.details, locale)}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {skillGroups.length > 0 && (
        <section>
          <SectionHeader title={dictionary.pages.skills} />
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {skillGroups.map((group) => (
              <div
                key={group.id}
                className="border border-[var(--color-border)] bg-white p-5"
              >
                <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--color-primary)]">
                  {resolveLocalizedText(group.category, locale)}
                </h3>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {group.items.map((skill) => (
                    <span
                      key={skill}
                      className="border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 text-xs font-medium text-[var(--color-text)]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
