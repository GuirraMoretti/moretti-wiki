import type { Locale, NavKey } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

interface PlaceholderSectionProps {
  locale: Locale;
  sectionKey: NavKey;
}

export function PlaceholderSection({
  locale,
  sectionKey,
}: PlaceholderSectionProps) {
  const dictionary = getDictionary(locale);
  const { title, description } = dictionary.placeholders[sectionKey];

  return (
    <section className="space-y-4">
      <header className="border-b-2 border-[var(--color-border)] pb-2">
        <h1 className="text-2xl font-bold text-[var(--color-heading)]">
          {title}
        </h1>
      </header>
      <div className="rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-[var(--color-text)]">
        <p className="m-0">{description}</p>
      </div>
    </section>
  );
}
