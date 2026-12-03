"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Newspaper, X } from "lucide-react";
import { buildLocalizedHref, type Locale } from "@/lib/i18n/config";
import {
  resolveLocalizedText,
  type Dictionary,
} from "@/lib/i18n/dictionaries";
import type { NewsItem } from "@/lib/content/types";
import { toPublicAssetUrl } from "@/lib/supabase/assets";
import { isExternalHref } from "@/components/shared/CardLink";

interface NewsBoardProps {
  locale: Locale;
  items: NewsItem[];
  dictionary: Dictionary;
}

const STORIES_HEADING: Record<Locale, string> = {
  en: "All Stories",
  pt: "Todas as Publicações",
  es: "Todas las Publicaciones",
};

const OPEN_LINK_LABEL: Record<Locale, string> = {
  en: "Open original post / article",
  pt: "Abrir publicação original",
  es: "Abrir publicación original",
};

export function NewsBoard({ locale, items, dictionary }: NewsBoardProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("__all__");
  const [activeItem, setActiveItem] = useState<NewsItem | null>(null);

  useEffect(() => {
    if (!activeItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveItem(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeItem]);

  const featuredItems = useMemo(() => {
    const explicitlyFeatured = items.filter((item) => item.featured);
    return (explicitlyFeatured.length > 0 ? explicitlyFeatured : items).slice(
      0,
      3
    );
  }, [items]);

  const categories = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const item of items) {
      const cat = (item.category || "Update").trim();
      if (cat && !seen.has(cat)) {
        seen.add(cat);
        list.push(cat);
      }
    }
    return list;
  }, [items]);

  const filteredItems = useMemo(() => {
    if (selectedCategory === "__all__") return items;
    return items.filter(
      (item) => (item.category || "Update").trim() === selectedCategory
    );
  }, [items, selectedCategory]);

  if (items.length === 0) {
    return (
      <p className="border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-sm text-[var(--color-muted)]">
        {dictionary.pages.emptyState}
      </p>
    );
  }

  return (
    <div className="space-y-12">
      {/* 1. Featured 3-Column Visual Strip (matching matheus.wiki, sharp 0px design) */}
      <section aria-label="Featured news">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {featuredItems.map((item) => {
            const thumb = toPublicAssetUrl(item.imageUrl);
            const title = resolveLocalizedText(item.title, locale);
            const category = item.category || "Update";

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveItem(item)}
                className="group relative flex h-[280px] w-full flex-col justify-end overflow-hidden border border-[var(--color-border)] bg-slate-900 text-left transition-all hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]"
              >
                {thumb ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={thumb}
                    alt={title}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-br from-[#0f766e] via-[#134e4a] to-[#0f172a]"
                  />
                )}

                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent"
                />

                <div className="relative z-10 p-5 text-white">
                  <span className="inline-block bg-[var(--color-primary)] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-white">
                    {category}
                  </span>
                  <p className="mt-2 font-mono text-xs text-slate-200">
                    {item.date}
                  </p>
                  <h2 className="mt-1 line-clamp-3 text-lg font-bold leading-snug text-white">
                    {title}
                  </h2>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Sharp Category Filter Bar */}
      <div
        role="group"
        aria-label={dictionary.nav.news}
        className="flex flex-wrap items-center justify-center gap-3 border-t border-b border-[var(--color-border)] py-3.5"
      >
        <button
          type="button"
          onClick={() => setSelectedCategory("__all__")}
          aria-pressed={selectedCategory === "__all__"}
          className={`px-3 py-1 text-sm transition-colors ${
            selectedCategory === "__all__"
              ? "border-b-2 border-[var(--color-primary)] font-semibold text-[var(--color-primary)]"
              : "border-b-2 border-transparent font-medium text-[var(--color-muted)] hover:text-[var(--color-heading)]"
          }`}
        >
          {dictionary.pages.allCategories}
        </button>

        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            aria-pressed={selectedCategory === cat}
            className={`px-3 py-1 text-sm transition-colors ${
              selectedCategory === cat
                ? "border-b-2 border-[var(--color-primary)] font-semibold text-[var(--color-primary)]"
                : "border-b-2 border-transparent font-medium text-[var(--color-muted)] hover:text-[var(--color-heading)]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* 3. All Stories 3-Column Card Grid */}
      <section>
        <h2 className="mb-6 border-b-2 border-[var(--color-border)] pb-2.5 text-2xl font-bold text-[var(--color-heading)]">
          {STORIES_HEADING[locale]}
        </h2>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => {
            const thumb = toPublicAssetUrl(item.imageUrl);
            const title = resolveLocalizedText(item.title, locale);
            const summary = resolveLocalizedText(item.summary, locale);
            const category = item.category || "Update";

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveItem(item)}
                className="group flex flex-col overflow-hidden border border-[var(--color-border)] bg-white text-left transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[var(--shadow-card-hover)]"
              >
                <div className="relative h-44 w-full overflow-hidden border-b border-[var(--color-border)] bg-[var(--color-surface)]">
                  {thumb ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={thumb}
                      alt={title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[var(--color-surface)] text-slate-300">
                      <Newspaper className="h-8 w-8" aria-hidden="true" />
                    </div>
                  )}

                  <span className="absolute left-3 top-3 bg-[var(--color-primary)] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-white">
                    {category}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <time className="font-mono text-xs text-[var(--color-muted)]">
                    {item.date}
                  </time>
                  <h3 className="mt-1.5 text-base font-bold leading-snug text-[var(--color-heading)] transition-colors group-hover:text-[var(--color-primary)]">
                    {title}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--color-text)]">
                    {summary}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. Sharp Editorial Detail Modal (matching matheus.wiki interaction) */}
      {activeItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="news-modal-title"
          onClick={() => setActiveItem(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-[var(--color-border)] bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--color-border)] p-6">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="bg-[var(--color-primary-tint)] px-2 py-0.5 text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
                    {activeItem.category || "Update"}
                  </span>
                  <time className="font-mono text-xs text-[var(--color-muted)]">
                    {activeItem.date}
                  </time>
                </div>
                <h3
                  id="news-modal-title"
                  className="mt-2 text-2xl font-bold leading-snug text-[var(--color-heading)]"
                >
                  {resolveLocalizedText(activeItem.title, locale)}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setActiveItem(null)}
                aria-label="Close modal"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-[var(--color-border)] text-[var(--color-muted)] hover:bg-[var(--color-surface)] hover:text-[var(--color-heading)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {toPublicAssetUrl(activeItem.imageUrl) && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={toPublicAssetUrl(activeItem.imageUrl)!}
                alt={resolveLocalizedText(activeItem.title, locale)}
                className="max-h-80 w-full border-b border-[var(--color-border)] object-cover"
              />
            )}

            <div className="space-y-6 p-6">
              <p className="text-[16px] leading-[1.75] text-[var(--color-text)]">
                {resolveLocalizedText(activeItem.summary, locale)}
              </p>

              {activeItem.url && (
                <div>
                  {isExternalHref(activeItem.url) ? (
                    <a
                      href={activeItem.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-primary-hover)]"
                    >
                      <span>{OPEN_LINK_LABEL[locale]}</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  ) : (
                    <Link
                      href={buildLocalizedHref(locale, activeItem.url)}
                      onClick={() => setActiveItem(null)}
                      className="inline-flex items-center gap-2 bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-primary-hover)]"
                    >
                      <span>{OPEN_LINK_LABEL[locale]}</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
