import { ArrowUpRight } from "lucide-react";
import { buildLocalizedHref, type Locale } from "@/lib/i18n/config";
import {
  resolveLocalizedText,
  type Dictionary,
} from "@/lib/i18n/dictionaries";
import type { NewsItem } from "@/lib/content/types";
import { toPublicAssetUrl } from "@/lib/supabase/assets";
import { CardLink } from "@/components/shared/CardLink";
import { SectionHeader } from "./SectionHeader";

interface NewsListProps {
  locale: Locale;
  news: NewsItem[];
  dictionary: Dictionary;
  showHeader?: boolean;
  compact?: boolean;
}

export function NewsList({
  locale,
  news,
  dictionary,
  showHeader = true,
  compact = false,
}: NewsListProps) {
  if (news.length === 0) return null;

  return (
    <section aria-labelledby={showHeader ? "section-news" : undefined}>
      {showHeader && (
        <div id="section-news">
          <SectionHeader
            title={dictionary.landing.recentNews}
            viewAllHref={buildLocalizedHref(locale, "/news")}
            viewAllLabel={dictionary.landing.viewAll}
          />
        </div>
      )}

      <div className={compact ? "space-y-3" : "space-y-4"}>
        {news.map((item) => {
          const thumb = toPublicAssetUrl(item.imageUrl);
          const title = resolveLocalizedText(item.title, locale);

          return (
            <CardLink
              key={item.id}
              href={item.url}
              locale={locale}
              className={`group flex flex-col border border-[var(--color-border)] bg-white transition-all hover:border-slate-300 hover:shadow-[var(--shadow-card-hover)] sm:flex-row sm:items-center ${
                compact ? "gap-3 p-3.5" : "gap-4 p-5 sm:gap-6"
              }`}
            >
              {thumb && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={thumb}
                  alt={title}
                  className={`shrink-0 border border-[var(--color-border)] object-cover ${
                    compact
                      ? "h-28 w-full sm:h-[56px] sm:w-[76px]"
                      : "h-40 w-full sm:h-[92px] sm:w-[130px]"
                  }`}
                />
              )}

              <div className="min-w-0 flex-1">
                <time
                  className={`block font-mono text-[var(--color-muted)] ${
                    compact ? "text-xs" : "text-xs"
                  }`}
                >
                  {item.date}
                </time>
                <h3
                  className={`mt-0.5 inline-flex items-center gap-1.5 font-bold text-[var(--color-heading)] transition-colors group-hover:text-[var(--color-primary)] ${
                    compact ? "text-sm leading-snug" : "text-base"
                  }`}
                >
                  <span>{title}</span>
                  {item.url && (
                    <ArrowUpRight
                      className="h-3.5 w-3.5 shrink-0 text-[var(--color-muted)] transition-colors group-hover:text-[var(--color-primary)]"
                      aria-hidden="true"
                    />
                  )}
                </h3>
                <p
                  className={`leading-relaxed text-[var(--color-text)] ${
                    compact ? "mt-1 text-xs" : "mt-1.5 text-sm"
                  }`}
                >
                  {resolveLocalizedText(item.summary, locale)}
                </p>
              </div>
            </CardLink>
          );
        })}
      </div>
    </section>
  );
}
