"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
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
        return (
          <div className="border-t border-b border-[var(--color-border)]">
            <div className="flex flex-col gap-2 px-2 py-5 sm:flex-row sm:items-baseline sm:gap-8">
              <time className="w-24 shrink-0 font-mono text-sm text-[var(--color-muted)]">
                {note.date}
              </time>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
                  {resolveLocalizedText(note.topic, previewLocale)}
                </p>
                <h3 className="mt-1 inline-flex items-center gap-1.5 text-lg font-bold text-[var(--color-heading)]">
                  <span>{resolveLocalizedText(note.title, previewLocale)}</span>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-[var(--color-muted)]"
                    aria-hidden="true"
                  />
                </h3>
                {resolveLocalizedText(note.excerpt, previewLocale) && (
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-text)]">
                    {resolveLocalizedText(note.excerpt, previewLocale)}
                  </p>
                )}
              </div>
            </div>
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
