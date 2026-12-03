import Link from "next/link";
import { DEFAULT_LOCALE } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

export default function LocaleNotFound() {
  const dictionary = getDictionary(DEFAULT_LOCALE);

  return (
    <section className="mx-auto max-w-md py-16 text-center">
      <h1 className="text-2xl font-bold text-[var(--color-heading)]">
        {dictionary.notFound.title}
      </h1>
      <p className="mt-2 text-[var(--color-muted)]">
        {dictionary.notFound.description}
      </p>
      <Link
        href={`/${DEFAULT_LOCALE}`}
        className="mt-6 inline-block rounded-md bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--color-primary-hover)] transition-colors"
      >
        {dictionary.notFound.backHome}
      </Link>
    </section>
  );
}
