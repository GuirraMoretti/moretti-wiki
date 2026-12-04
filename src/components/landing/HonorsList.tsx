import { Award, ArrowUpRight } from "lucide-react";
import { buildLocalizedHref, type Locale } from "@/lib/i18n/config";
import {
  resolveLocalizedText,
  type Dictionary,
} from "@/lib/i18n/dictionaries";
import type { HonorItem } from "@/lib/content/types";
import { toPublicAssetUrl } from "@/lib/supabase/assets";
import { getThumbnailImageStyle } from "@/lib/content/thumbnail-frame";
import { CardLink, isExternalHref } from "@/components/shared/CardLink";
import { SectionHeader } from "./SectionHeader";

interface HonorsListProps {
  locale: Locale;
  honors: HonorItem[];
  dictionary: Dictionary;
  compact?: boolean;
  showHeader?: boolean;
}

export function HonorsList({
  locale,
  honors,
  dictionary,
  compact = false,
  showHeader = true,
}: HonorsListProps) {
  if (honors.length === 0) return null;

  return (
    <section aria-labelledby={showHeader ? "section-honors" : undefined}>
      {showHeader && (
        <div id="section-honors">
          <SectionHeader
            title={dictionary.landing.selectHonors}
            viewAllHref={buildLocalizedHref(locale, "/cv")}
            viewAllLabel={dictionary.landing.viewAll}
          />
        </div>
      )}

      <ul className="divide-y divide-[var(--color-border)] border-t border-b border-[var(--color-border)]">
        {honors.map((honor) => {
          const external = honor.url ? isExternalHref(honor.url) : false;
          const thumb = toPublicAssetUrl(honor.imageUrl);
          const title = resolveLocalizedText(honor.title, locale);

          return (
            <li key={honor.id}>
              <CardLink
                href={honor.url}
                locale={locale}
                className={`group flex flex-col gap-1 px-2 transition-colors hover:bg-[var(--color-surface)] sm:flex-row sm:items-center sm:justify-between sm:gap-4 ${
                  compact ? "py-2.5" : "py-4"
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  {thumb ? (
                    <div className="h-10 w-10 shrink-0 overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={thumb}
                        alt={title}
                        style={getThumbnailImageStyle(honor.thumbnailFrame)}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : (
                    <Award
                      className="h-4 w-4 shrink-0 text-[var(--color-primary)]"
                      aria-hidden="true"
                    />
                  )}
                  <div className="min-w-0">
                    <p
                      className={`inline-flex items-center gap-1.5 font-semibold text-[var(--color-heading)] transition-colors group-hover:text-[var(--color-primary)] ${
                        compact ? "text-sm leading-snug" : ""
                      }`}
                    >
                      <span>{title}</span>
                      {honor.url && (
                        <ArrowUpRight
                          className={`h-3.5 w-3.5 shrink-0 text-[var(--color-muted)] transition-colors group-hover:text-[var(--color-primary)] ${
                            external ? "opacity-90" : "opacity-60"
                          }`}
                          aria-hidden="true"
                        />
                      )}
                    </p>
                    <p
                      className={`mt-0.5 text-[var(--color-muted)] ${
                        compact ? "text-xs leading-relaxed" : "text-sm"
                      }`}
                    >
                      {resolveLocalizedText(honor.note, locale)}
                    </p>
                  </div>
                </div>
                <span
                  className={`shrink-0 font-mono text-[var(--color-muted)] ${
                    compact ? "text-xs" : "text-sm"
                  }`}
                >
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
