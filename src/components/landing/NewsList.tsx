"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { buildLocalizedHref, type Locale } from "@/lib/i18n/config";
import {
  resolveLocalizedText,
  type Dictionary,
} from "@/lib/i18n/dictionaries";
import type { NewsItem } from "@/lib/content/types";
import { toPublicAssetUrl } from "@/lib/supabase/assets";
import { getThumbnailImageStyle } from "@/lib/content/thumbnail-frame";
import { StoryModal } from "@/components/shared/StoryModal";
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
  const [activeItem, setActiveItem] = useState<NewsItem | null>(null);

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
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveItem(item)}
              className={`group flex w-full flex-col border border-[var(--color-border)] bg-white text-left transition-all hover:border-slate-300 hover:shadow-[var(--shadow-card-hover)] sm:flex-row sm:items-center ${
                compact ? "gap-3 p-3.5" : "gap-4 p-5 sm:gap-6"
              }`}
            >
              {thumb && (
                <div
                  className={`aspect-[4/3] shrink-0 overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)] ${
                    compact ? "w-full sm:w-[84px]" : "w-full sm:w-[136px]"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={thumb}
                    alt={title}
                    style={getThumbnailImageStyle(item.thumbnailFrame)}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <time className="font-mono text-xs text-[var(--color-muted)]">
                    {item.date}
                  </time>
                  {item.category && (
                    <span className="bg-[var(--color-primary-tint)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--color-primary)]">
                      {item.category}
                    </span>
                  )}
                </div>
                <h3
                  className={`mt-1 inline-flex items-center gap-1.5 font-bold text-[var(--color-heading)] transition-colors group-hover:text-[var(--color-primary)] ${
                    compact ? "text-sm leading-snug" : "text-base"
                  }`}
                >
                  <span>{title}</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 shrink-0 text-[var(--color-muted)] transition-colors group-hover:text-[var(--color-primary)]"
                    aria-hidden="true"
                  />
                </h3>
                <p
                  className={`leading-relaxed text-[var(--color-text)] ${
                    compact ? "mt-1 text-xs" : "mt-1.5 text-sm"
                  }`}
                >
                  {resolveLocalizedText(item.summary, locale)}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {activeItem && (
        <StoryModal
          key={activeItem.id}
          item={activeItem}
          locale={locale}
          onClose={() => setActiveItem(null)}
        />
      )}
    </section>
  );
}
