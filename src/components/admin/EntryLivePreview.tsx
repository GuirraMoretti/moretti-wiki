"use client";

import { useState } from "react";
import { ArrowUpRight, Star } from "lucide-react";
import { LOCALES, LOCALE_LABELS, type Locale } from "@/lib/i18n/config";
import {
  getDictionary,
  resolveLocalizedText,
} from "@/lib/i18n/dictionaries";
import type { UnifiedEntry } from "@/lib/content/types";
import {
  entryToHonor,
  entryToNewsItem,
  entryToNote,
  entryToProject,
  entryToPublication,
} from "@/lib/supabase/mappers";
import {
  getPreviewViewOptions,
  type PreviewViewMode,
} from "@/lib/admin/preview-entry";
import { NewsList } from "@/components/landing/NewsList";
import { ProjectsList } from "@/components/landing/ProjectsList";
import { ResearchList } from "@/components/landing/ResearchList";
import { HonorsList } from "@/components/landing/HonorsList";
import { StoryModal } from "@/components/shared/StoryModal";
import { EditorialMarkdown } from "@/components/blog/EditorialMarkdown";
import {
  estimateReadingTimeMinutes,
  formatBlogDate,
  safeBlogImageSrc,
} from "@/lib/blog/reading-time";

interface EntryLivePreviewProps {
  entry: UnifiedEntry;
}

export function EntryLivePreview({ entry }: EntryLivePreviewProps) {
  const [previewLocale, setPreviewLocale] = useState<Locale>("en");
  const [selectedView, setSelectedView] = useState<PreviewViewMode | null>(
    null
  );

  const viewOptions = getPreviewViewOptions(entry);
  const activeView: PreviewViewMode =
    selectedView && viewOptions.some((opt) => opt.mode === selectedView)
      ? selectedView
      : viewOptions[0].mode;

  const dictionary = getDictionary(previewLocale);
  const isNewsOnlyType =
    entry.type === "milestone" ||
    entry.type === "post" ||
    entry.type === "certification";

  const renderPreviewBody = () => {
    switch (activeView) {
      case "project": {
        const project = entryToProject(entry);
        return (
          <ProjectsList
            locale={previewLocale}
            projects={[project]}
            dictionary={dictionary}
            showHeader={false}
          />
        );
      }
      case "research": {
        const publication = entryToPublication(entry);
        return (
          <ResearchList
            locale={previewLocale}
            publications={[publication]}
            dictionary={dictionary}
            showHeader={false}
          />
        );
      }
      case "honor": {
        const honor = entryToHonor(entry);
        return (
          <HonorsList
            locale={previewLocale}
            honors={[honor]}
            dictionary={dictionary}
            showHeader={false}
          />
        );
      }
      case "note": {
        const note = entryToNote(entry);
        const bodyText = resolveLocalizedText(note.body, previewLocale);
        const excerptText = resolveLocalizedText(note.excerpt, previewLocale);
        const readMins = estimateReadingTimeMinutes(bodyText || excerptText);
        const thumbSrc = safeBlogImageSrc(note.imageUrl);
        return (
          <div className="space-y-4">
            <div className="border-t border-b border-[var(--color-border)]">
              <div className="flex flex-col gap-4 px-2 py-5 sm:flex-row sm:items-start sm:gap-5">
                {thumbSrc && (
                  <div className="h-36 w-full shrink-0 overflow-hidden border border-[var(--color-border)] sm:h-24 sm:w-36">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={thumbSrc}
                      alt={resolveLocalizedText(note.title, previewLocale)}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <h3 className="inline-flex items-center gap-1.5 text-lg font-bold text-[var(--color-heading)]">
                    <span>{resolveLocalizedText(note.title, previewLocale)}</span>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-[var(--color-muted)]"
                      aria-hidden="true"
                    />
                  </h3>
                  {excerptText && (
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-text)]">
                      {excerptText}
                    </p>
                  )}
                  <div className="mt-2.5 flex flex-wrap items-center gap-2 font-mono text-xs text-[var(--color-muted)]">
                    <time>{formatBlogDate(note.date, previewLocale)}</time>
                    <span>·</span>
                    <span className="font-semibold uppercase tracking-wider text-[var(--color-primary)]">
                      {resolveLocalizedText(note.topic, previewLocale)}
                    </span>
                    <span>·</span>
                    <span>
                      {readMins} {dictionary.blog.minRead}
                    </span>
                    {note.featured && (
                      <span className="inline-flex items-center gap-1 border border-[var(--color-primary)]/25 bg-[var(--color-primary-tint)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--color-primary)]">
                        <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                        <span>{dictionary.blog.featured}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {bodyText && (
              <div className="border border-[var(--color-border)] bg-[#fafaf8] px-5 py-4 text-[15px] text-[#1a1a1a]">
                <p className="mb-3 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                  Markdown Reader Preview
                </p>
                <EditorialMarkdown content={bodyText} />
              </div>
            )}
          </div>
        );
      }
      case "news": {
        const newsItem = entryToNewsItem(entry);
        return (
          <NewsList
            locale={previewLocale}
            news={[newsItem]}
            dictionary={dictionary}
            showHeader={false}
          />
        );
      }
      case "modal": {
        const newsItem = entryToNewsItem(entry);
        return <StoryModal item={newsItem} locale={previewLocale} inline />;
      }
    }
  };

  return (
    <section
      aria-label="Live Preview"
      className="border border-[var(--color-border)] bg-white"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--color-heading)]">
            Live Preview
          </span>
          <span
            className={`px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
              entry.published
                ? "bg-[var(--color-primary-tint)] text-[var(--color-primary)]"
                : "bg-slate-200 text-slate-700"
            }`}
          >
            {entry.published ? "Published" : "Draft — not visible publicly"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {viewOptions.length > 1 && (
            <div
              role="tablist"
              aria-label="Preview view mode"
              className="inline-flex items-center gap-2"
            >
              {viewOptions.map((opt) => {
                const active = opt.mode === activeView;
                return (
                  <button
                    key={opt.mode}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedView(opt.mode)}
                    className={`pb-0.5 text-xs font-semibold transition-colors ${
                      active
                        ? "border-b-2 border-[var(--color-primary)] text-[var(--color-primary)]"
                        : "border-b-2 border-transparent text-[var(--color-muted)] hover:text-[var(--color-heading)]"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          )}

          <div
            role="tablist"
            aria-label="Preview language"
            className="inline-flex items-center gap-1.5 text-xs"
          >
            {LOCALES.map((loc) => {
              const active = loc === previewLocale;
              return (
                <button
                  key={loc}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setPreviewLocale(loc)}
                  className={`px-1 py-0.5 font-mono transition-colors ${
                    active
                      ? "border-b-2 border-[var(--color-primary)] font-bold text-[var(--color-primary)]"
                      : "border-b-2 border-transparent text-[var(--color-muted)] hover:text-[var(--color-heading)]"
                  }`}
                >
                  {LOCALE_LABELS[loc]}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="space-y-3 p-5">
        {isNewsOnlyType && !entry.showInNews && (
          <p className="border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
            Show in Recent News is off — this item will not appear in the News
            feed until enabled.
          </p>
        )}

        <div
          className={
            activeView === "modal" ? "" : "pointer-events-none select-none"
          }
          aria-disabled={activeView === "modal" ? undefined : "true"}
        >
          {renderPreviewBody()}
        </div>
      </div>
    </section>
  );
}
