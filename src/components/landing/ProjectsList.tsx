import { ArrowUpRight } from "lucide-react";
import { buildLocalizedHref, type Locale } from "@/lib/i18n/config";
import {
  resolveLocalizedText,
  type Dictionary,
} from "@/lib/i18n/dictionaries";
import type { ProjectItem } from "@/lib/content/types";
import { toPublicAssetUrl } from "@/lib/supabase/assets";
import { getThumbnailImageStyle } from "@/lib/content/thumbnail-frame";
import { CardLink } from "@/components/shared/CardLink";
import { SectionHeader } from "./SectionHeader";

interface ProjectsListProps {
  locale: Locale;
  projects: ProjectItem[];
  dictionary: Dictionary;
  showHeader?: boolean;
}

export function ProjectsList({
  locale,
  projects,
  dictionary,
  showHeader = true,
}: ProjectsListProps) {
  if (projects.length === 0) return null;

  return (
    <section aria-labelledby={showHeader ? "section-projects" : undefined}>
      {showHeader && (
        <div id="section-projects">
          <SectionHeader
            title={dictionary.landing.featuredProjects}
            viewAllHref={buildLocalizedHref(locale, "/projects")}
            viewAllLabel={dictionary.landing.viewAll}
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {projects.map((project) => {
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
                  <h3 className="mt-2 inline-flex items-center gap-1.5 text-lg font-bold leading-snug text-[var(--color-heading)] transition-colors group-hover:text-[var(--color-primary)]">
                    <span>{title}</span>
                    {project.url && (
                      <ArrowUpRight
                        className="h-4 w-4 shrink-0 text-[var(--color-muted)] transition-colors group-hover:text-[var(--color-primary)]"
                        aria-hidden="true"
                      />
                    )}
                  </h3>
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
    </section>
  );
}
