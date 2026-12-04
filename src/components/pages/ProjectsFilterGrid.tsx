"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import {
  resolveLocalizedText,
  type Dictionary,
} from "@/lib/i18n/dictionaries";
import type { ProjectItem } from "@/lib/content/types";
import { toPublicAssetUrl } from "@/lib/supabase/assets";
import { getThumbnailImageStyle } from "@/lib/content/thumbnail-frame";
import { CardLink } from "@/components/shared/CardLink";

interface ProjectsFilterGridProps {
  locale: Locale;
  projects: ProjectItem[];
  dictionary: Dictionary;
}

export function ProjectsFilterGrid({
  locale,
  projects,
  dictionary,
}: ProjectsFilterGridProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("__all__");

  const categories = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const p of projects) {
      const cat = resolveLocalizedText(p.category, locale);
      if (cat && !seen.has(cat)) {
        seen.add(cat);
        list.push(cat);
      }
    }
    return list;
  }, [projects, locale]);

  const filtered = useMemo(() => {
    if (selectedCategory === "__all__") return projects;
    return projects.filter(
      (p) => resolveLocalizedText(p.category, locale) === selectedCategory
    );
  }, [projects, selectedCategory, locale]);

  if (projects.length === 0) {
    return (
      <p className="border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-sm text-[var(--color-muted)]">
        {dictionary.pages.emptyState}
      </p>
    );
  }

  return (
    <div className="space-y-8">
      <div
        role="group"
        aria-label={dictionary.nav.projects}
        className="flex flex-wrap items-center gap-3 border-b border-[var(--color-border)] pb-3"
      >
        <button
          type="button"
          onClick={() => setSelectedCategory("__all__")}
          aria-pressed={selectedCategory === "__all__"}
          className={`px-3 py-1.5 text-sm transition-colors ${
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
            className={`px-3 py-1.5 text-sm transition-colors ${
              selectedCategory === cat
                ? "border-b-2 border-[var(--color-primary)] font-semibold text-[var(--color-primary)]"
                : "border-b-2 border-transparent font-medium text-[var(--color-muted)] hover:text-[var(--color-heading)]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {filtered.map((project) => {
          const thumb = toPublicAssetUrl(project.imageUrl);
          const title = resolveLocalizedText(project.title, locale);

          return (
            <CardLink
              key={project.id}
              href={project.url}
              locale={locale}
              className="group flex flex-col justify-between border border-[var(--color-border)] bg-white transition-all hover:border-slate-300 hover:shadow-[var(--shadow-card-hover)]"
            >
              <div>
                {thumb && (
                  <div className="aspect-[4/3] w-full overflow-hidden border-b border-[var(--color-border)] bg-[var(--color-surface)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={thumb}
                      alt={title}
                      style={getThumbnailImageStyle(project.thumbnailFrame)}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
                <div className="p-6 pb-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
                    {resolveLocalizedText(project.category, locale)}
                  </p>
                  <h2 className="mt-2 inline-flex items-center gap-1.5 text-lg font-bold leading-snug text-[var(--color-heading)] transition-colors group-hover:text-[var(--color-primary)]">
                    <span>{title}</span>
                    {project.url && (
                      <ArrowUpRight
                        className="h-4 w-4 shrink-0 text-[var(--color-muted)] transition-colors group-hover:text-[var(--color-primary)]"
                        aria-hidden="true"
                      />
                    )}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--color-text)]">
                    {resolveLocalizedText(project.summary, locale)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 p-6 pt-5">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 text-xs font-medium text-[var(--color-text)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </CardLink>
          );
        })}
      </div>
    </div>
  );
}
