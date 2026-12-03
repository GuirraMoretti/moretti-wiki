import { Award, ArrowUpRight } from "lucide-react";
import { buildLocalizedHref, type Locale } from "@/lib/i18n/config";
import {
  resolveLocalizedText,
  type Dictionary,
} from "@/lib/i18n/dictionaries";
import type { HonorItem } from "@/lib/content/types";
import { CardLink, isExternalHref } from "@/components/shared/CardLink";
import { SectionHeader } from "./SectionHeader";

interface HonorsListProps {
  locale: Locale;
  honors: HonorItem[];
  dictionary: Dictionary;
}

export function HonorsList({ locale, honors, dictionary }: HonorsListProps) {
  if (honors.length === 0) return null;

  return (
    <section aria-labelledby="section-honors">
      <div id="section-honors">
        <SectionHeader
          title={dictionary.landing.selectHonors}
          viewAllHref={buildLocalizedHref(locale, "/cv")}
          viewAllLabel={dictionary.landing.viewAll}
        />
      </div>

      <ul className="divide-y divide-[var(--color-border)] border-t border-b border-[var(--color-border)]">
        {honors.map((honor) => {
          const external = honor.url ? isExternalHref(honor.url) : false;

          return (
            <li key={honor.id}>
              <CardLink
                href={honor.url}
                locale={locale}
                className="group flex flex-col gap-1 px-2 py-4 transition-colors hover:bg-[var(--color-surface)] sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
              >
                <div className="flex min-w-0 items-start gap-3.5">
                  <Award
                    className="mt-1 h-4 w-4 shrink-0 text-[var(--color-primary)]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="inline-flex items-center gap-1.5 font-semibold text-[var(--color-heading)] group-hover:text-[var(--color-primary)] transition-colors">
                      <span>{resolveLocalizedText(honor.title, locale)}</span>
                      {honor.url && (
                        <ArrowUpRight
                          className={`h-3.5 w-3.5 shrink-0 text-[var(--color-muted)] transition-colors group-hover:text-[var(--color-primary)] ${
                            external ? "opacity-90" : "opacity-60"
                          }`}
                          aria-hidden="true"
                        />
                      )}
                    </p>
                    <p className="mt-0.5 text-sm text-[var(--color-muted)]">
                      {resolveLocalizedText(honor.note, locale)}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 pl-7 font-mono text-sm text-[var(--color-muted)] sm:pl-0">
                  {honor.year}
                </span>
              </CardLink>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
