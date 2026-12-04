import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import {
  ACTIVE_LOCALES,
  buildLocalizedHref,
  isValidLocale,
} from "@/lib/i18n/config";
import {
  getDictionary,
  resolveLocalizedText,
} from "@/lib/i18n/dictionaries";
import { getNoteBySlug, getNotes } from "@/lib/content/repository";

export async function generateStaticParams() {
  const notes = await getNotes();
  return ACTIVE_LOCALES.flatMap((locale) =>
    notes.map((note) => ({ locale, slug: note.slug }))
  );
}

export default async function NoteDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) notFound();

  const note = await getNoteBySlug(slug);
  if (!note) notFound();

  const dictionary = getDictionary(locale);
  const paragraphs = resolveLocalizedText(note.body, locale)
    .split(/\n\n+/)
    .filter(Boolean);

  return (
    <article className="max-w-[780px]">
      <Link
        href={buildLocalizedHref(locale, "/notes")}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-primary)] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>{dictionary.pages.backToNotes}</span>
      </Link>

      <header className="mt-6 border-b-2 border-[var(--color-border)] pb-5">
        <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
          <span>{resolveLocalizedText(note.topic, locale)}</span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <time className="font-mono font-normal text-[var(--color-muted)]">
            {note.date}
          </time>
        </div>

        <h1 className="mt-2.5 text-3xl font-extrabold leading-tight text-[var(--color-heading)]">
          {resolveLocalizedText(note.title, locale)}
        </h1>
      </header>

      <div className="mt-8 space-y-5 text-[16px] leading-[1.8] text-[var(--color-text)]">
        {paragraphs.map((p, index) => (
          <p key={index}>{p}</p>
        ))}
      </div>
    </article>
  );
}
