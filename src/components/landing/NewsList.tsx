import { ArrowUpRight } from "lucide-react";
import { buildLocalizedHref, type Locale } from "@/lib/i18n/config";
import {
  resolveLocalizedText,
  type Dictionary,
} from "@/lib/i18n/dictionaries";
import type { NewsItem } from "@/lib/content/types";
import { CardLink } from "@/components/shared/CardLink";
import { SectionHeader } from "./SectionHeader";

interface NewsListProps {
  locale: Locale;
  news: NewsItem[];
  dictionary: Dictionary;
  showHeader?: boolean;
}

export function NewsList({
  locale,
  news,
  dictionary,
  showHeader = true,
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

      <div className="space-y-4">
        {news.map((item) => (
          <CardLink
            key={item.id}
            href={item.url}
            locale={locale}
            className="group flex flex-col gap-2 border border-[var(--color-border)] bg-white p-5 transition-all hover:border-slate-300 hover:shadow-[var(--shadow-card-hover)] sm:flex-row sm:items-baseline sm:gap-8"
          >
            <time className="w-24 shrink-0 font-mono text-sm text-[var(--color-muted)]">
              {item.date}
            </time>
            <div className="min-w-0 flex-1">
              <h3 className="inline-flex items-center gap-1.5 text-base font-bold text-[var(--color-heading)] transition-colors group-hover:text-[var(--color-primary)]">
                <span>{resolveLocalizedText(item.title, locale)}</span>
                {item.url && (
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-[var(--color-muted)] transition-colors group-hover:text-[var(--color-primary)]"
                    aria-hidden="true"
                  />
                )}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-text)]">
                {resolveLocalizedText(item.summary, locale)}
              </p>
            </div>
          </CardLink>
        ))}
      </div>
    </section>
  );
}
