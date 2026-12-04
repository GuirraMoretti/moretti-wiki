import { ArrowUpRight } from "lucide-react";
import { buildLocalizedHref, type Locale } from "@/lib/i18n/config";
import {
  resolveLocalizedText,
  type Dictionary,
} from "@/lib/i18n/dictionaries";
import type { PublicationItem } from "@/lib/content/types";
import { toPublicAssetUrl } from "@/lib/supabase/assets";
import { getThumbnailImageStyle } from "@/lib/content/thumbnail-frame";
import { CardLink } from "@/components/shared/CardLink";
import { SectionHeader } from "./SectionHeader";

interface ResearchListProps {
  locale: Locale;
  publications: PublicationItem[];
  dictionary: Dictionary;
  showHeader?: boolean;
}

export function ResearchList({
  locale,
  publications,
  dictionary,
  showHeader = true,
}: ResearchListProps) {
  if (publications.length === 0) return null;

  return (
    <section aria-labelledby={showHeader ? "section-research" : undefined}>
      {showHeader && (
        <div id="section-research">
          <SectionHeader
            title={dictionary.landing.recentResearch}
            viewAllHref={buildLocalizedHref(locale, "/research")}
            viewAllLabel={dictionary.landing.viewAll}
          />
        </div>
      )}

      <div className="space-y-4">
        {publications.map((pub) => {
          const thumb = toPublicAssetUrl(pub.imageUrl);
          const title = resolveLocalizedText(pub.title, locale);

          return (
            <CardLink
              key={pub.id}
              href={pub.doiOrUrl}
              locale={locale}
              className="group flex flex-col gap-4 border border-[var(--color-border)] bg-white p-5 transition-all hover:border-slate-300 hover:shadow-[var(--shadow-card-hover)] sm:flex-row sm:items-center sm:gap-6"
            >
              {thumb && (
                <div className="aspect-[4/3] w-full shrink-0 overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)] sm:w-[140px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={thumb}
                    alt={title}
                    style={getThumbnailImageStyle(pub.thumbnailFrame)}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
                    {pub.venue}
                  </span>
                  <div className="flex items-center gap-3">
                    {pub.badge && (
                      <span className="bg-[var(--color-primary-tint)] px-2.5 py-0.5 text-xs font-semibold text-[var(--color-primary)]">
                        {resolveLocalizedText(pub.badge, locale)}
                      </span>
                    )}
                    <span className="font-mono text-xs text-[var(--color-muted)]">
                      {pub.year}
                    </span>
                  </div>
                </div>

                <h3 className="mt-2 inline-flex items-center gap-1.5 text-lg font-bold leading-snug text-[var(--color-heading)] transition-colors group-hover:text-[var(--color-primary)]">
                  <span>{title}</span>
                  {pub.doiOrUrl && (
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-[var(--color-muted)] transition-colors group-hover:text-[var(--color-primary)]"
                      aria-hidden="true"
                    />
                  )}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-[var(--color-text)]">
                  {resolveLocalizedText(pub.summary, locale)}
                </p>

                {pub.linkLabel && (
                  <p className="mt-3 text-sm font-medium text-[var(--color-primary)] group-hover:underline">
                    {resolveLocalizedText(pub.linkLabel, locale)}
                  </p>
                )}
              </div>
            </CardLink>
          );
        })}
      </div>
    </section>
  );
}
