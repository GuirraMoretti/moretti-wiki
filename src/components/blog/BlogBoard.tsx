"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search, Star } from "lucide-react";
import { buildLocalizedHref, type Locale } from "@/lib/i18n/config";
import {
  resolveLocalizedText,
  type Dictionary,
} from "@/lib/i18n/dictionaries";
import type { BlogPost } from "@/lib/content/types";
import {
  estimateReadingTimeMinutes,
  formatBlogDate,
  safeBlogImageSrc,
} from "@/lib/blog/reading-time";
import { getThumbnailImageStyle } from "@/lib/content/thumbnail-frame";

interface BlogBoardProps {
  locale: Locale;
  posts: BlogPost[];
  dictionary: Dictionary;
}

export function BlogBoard({ locale, posts, dictionary }: BlogBoardProps) {
  const [selectedTopic, setSelectedTopic] = useState<string>("all");
  const [query, setQuery] = useState<string>("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  const topics = useMemo(() => {
    const unique = new Set<string>();
    for (const post of posts) {
      const topic = resolveLocalizedText(post.topic, locale).trim();
      if (topic) unique.add(topic);
    }
    return Array.from(unique);
  }, [posts, locale]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filteredPosts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return posts.filter((post) => {
      const topic = resolveLocalizedText(post.topic, locale).trim();
      if (selectedTopic !== "all" && topic !== selectedTopic) {
        return false;
      }
      if (!normalizedQuery) return true;
      const searchable = [
        resolveLocalizedText(post.title, locale),
        resolveLocalizedText(post.excerpt, locale),
        topic,
        resolveLocalizedText(post.body, locale),
      ]
        .join(" ")
        .toLowerCase();
      return searchable.includes(normalizedQuery);
    });
  }, [posts, locale, selectedTopic, query]);

  if (posts.length === 0) {
    return (
      <p className="border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-sm text-[var(--color-muted)]">
        {dictionary.blog.emptyState}
      </p>
    );
  }

  return (
    <div>
      {/* Topic filter tabs + Ctrl+K live search */}
      <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label={dictionary.nav.blog}
          className="flex flex-wrap gap-1.5"
        >
          <button
            type="button"
            onClick={() => setSelectedTopic("all")}
            aria-pressed={selectedTopic === "all"}
            className={`cursor-pointer border px-3 py-1.5 text-sm font-semibold transition-colors ${
              selectedTopic === "all"
                ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                : "border-[var(--color-border)] bg-white text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
            }`}
          >
            {dictionary.blog.allTopics}
          </button>

          {topics.map((topic) => (
            <button
              key={topic}
              type="button"
              onClick={() => setSelectedTopic(topic)}
              aria-pressed={selectedTopic === topic}
              className={`cursor-pointer border px-3 py-1.5 text-sm font-semibold transition-colors ${
                selectedTopic === topic
                  ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                  : "border-[var(--color-border)] bg-white text-[var(--color-text)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
              }`}
            >
              {topic}
            </button>
          ))}
        </div>

        <div className="relative flex w-full items-center sm:w-72">
          <Search
            className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--color-muted)]"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setQuery("");
                searchInputRef.current?.blur();
              }
            }}
            placeholder={dictionary.blog.searchPlaceholder}
            aria-label={dictionary.blog.searchPlaceholder}
            className="w-full border border-[var(--color-border)] bg-[var(--color-surface)] py-1.5 pl-9 pr-14 text-sm text-[var(--color-heading)] placeholder:text-[var(--color-muted)] focus:border-[var(--color-primary)] focus:bg-white focus:outline-none"
          />
          <kbd
            aria-hidden="true"
            className="pointer-events-none absolute right-2.5 hidden border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[11px] text-[var(--color-muted)] sm:inline-block"
          >
            Ctrl K
          </kbd>
        </div>
      </div>

      {/* Article Rows (left thumbnail on desktop, top full-width on mobile) */}
      {filteredPosts.length === 0 ? (
        <div className="border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-center">
          <p className="text-sm text-[var(--color-muted)]">
            {dictionary.blog.noResults}
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedTopic("all");
              setQuery("");
            }}
            className="mt-3 cursor-pointer border border-[var(--color-primary)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-white"
          >
            {dictionary.blog.clearFilters}
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
          {filteredPosts.map((post) => {
            const title = resolveLocalizedText(post.title, locale);
            const excerpt = resolveLocalizedText(post.excerpt, locale);
            const topic = resolveLocalizedText(post.topic, locale);
            const body = resolveLocalizedText(post.body, locale);
            const readMins = estimateReadingTimeMinutes(body || excerpt);
            const thumbSrc = safeBlogImageSrc(post.imageUrl);

            return (
              <Link
                key={post.id}
                href={buildLocalizedHref(
                  locale,
                  `/blog/${encodeURIComponent(post.slug)}`
                )}
                className="group flex flex-col gap-4 px-2 py-6 transition-colors hover:bg-[var(--color-surface)] sm:flex-row sm:items-start sm:gap-6"
              >
                {thumbSrc && (
                  <div className="h-44 w-full shrink-0 overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)] sm:h-[104px] sm:w-[164px]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={thumbSrc}
                      alt={title}
                      style={getThumbnailImageStyle(post.thumbnailFrame)}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <h2 className="inline-flex items-baseline gap-1.5 text-xl font-bold leading-snug text-[var(--color-heading)] transition-colors group-hover:text-[var(--color-primary)]">
                    <span>{title}</span>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 translate-y-0.5 text-[var(--color-muted)] transition-colors group-hover:text-[var(--color-primary)]"
                      aria-hidden="true"
                    />
                  </h2>

                  {excerpt && (
                    <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-text)]">
                      {excerpt}
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap items-center gap-2 font-mono text-xs text-[var(--color-muted)]">
                    <time>{formatBlogDate(post.date, locale)}</time>
                    {topic && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold uppercase tracking-wider text-[var(--color-primary)]">
                          {topic}
                        </span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span>
                      {readMins} {dictionary.blog.minRead}
                    </span>
                    {post.featured && (
                      <span className="inline-flex items-center gap-1 border border-[var(--color-primary)]/25 bg-[var(--color-primary-tint)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--color-primary)]">
                        <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                        <span>{dictionary.blog.featured}</span>
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
