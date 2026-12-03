import type { ReactNode } from "react";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";

interface SiteShellProps {
  locale: Locale;
  children: ReactNode;
}

export function SiteShell({ locale, children }: SiteShellProps) {
  const dictionary = getDictionary(locale);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg)] text-[var(--color-text)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-[var(--color-primary)] focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        {dictionary.a11y.skipToContent}
      </a>

      <SiteHeader locale={locale} dictionary={dictionary} />

      <main
        id="main-content"
        className="mx-auto w-full max-w-[1200px] flex-1 px-6 py-12 sm:px-12 md:py-16"
      >
        {children}
      </main>

      <SiteFooter dictionary={dictionary} />
    </div>
  );
}
