import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { buildLocalizedHref, isValidLocale } from "@/lib/i18n/config";
import {
  getDictionary,
  resolveLocalizedText,
} from "@/lib/i18n/dictionaries";
import { getNotes } from "@/lib/content/repository";
import { PageTitle } from "@/components/pages/PageTitle";

export default async function NotesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  const dictionary = getDictionary(locale);
  const notes = await getNotes();

  return (
    <div>
      <PageTitle
        title={dictionary.nav.notes}
        subtitle={dictionary.pages.notesSubtitle}
      />

      {notes.length === 0 ? (
        <p className="border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-sm text-[var(--color-muted)]">
          {dictionary.pages.emptyState}
        </p>
      ) : (
        <div className="divide-y divide-[var(--color-border)] border-t border-b border-[var(--color-border)]">
          {notes.map((note) => (
            <Link
              key={note.id}
              href={buildLocalizedHref(locale, `/notes/${note.slug}`)}
              className="group flex flex-col gap-2 px-2 py-6 transition-colors hover:bg-[var(--color-surface)] sm:flex-row sm:items-baseline sm:gap-8"
            >
              <time className="w-24 shrink-0 font-mono text-sm text-[var(--color-muted)]">
                {note.date}
              </time>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
                  {resolveLocalizedText(note.topic, locale)}
                </p>
                <h2 className="mt-1 inline-flex items-center gap-1.5 text-lg font-bold text-[var(--color-heading)] transition-colors group-hover:text-[var(--color-primary)]">
                  <span>{resolveLocalizedText(note.title, locale)}</span>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-[var(--color-muted)] transition-colors group-hover:text-[var(--color-primary)]"
                    aria-hidden="true"
                  />
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-text)]">
                  {resolveLocalizedText(note.excerpt, locale)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
