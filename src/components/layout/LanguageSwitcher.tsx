"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ACTIVE_LOCALES,
  LOCALE_LABELS,
  LOCALE_NAMES,
  localizePath,
  type Locale,
} from "@/lib/i18n/config";

interface LanguageSwitcherProps {
  locale: Locale;
  ariaLabel: string;
}

export function LanguageSwitcher({ locale, ariaLabel }: LanguageSwitcherProps) {
  const pathname = usePathname() || `/${locale}`;

  if (ACTIVE_LOCALES.length <= 1) {
    return null;
  }

  return (
      <div
      role="group"
      aria-label={ariaLabel}
      className="inline-flex items-center gap-1.5 text-xs tracking-wider"
    >
      {ACTIVE_LOCALES.map((targetLocale, index) => {
        const isActive = targetLocale === locale;
        const href = localizePath(pathname, targetLocale);

        return (
          <span key={targetLocale} className="inline-flex items-center">
            {index > 0 && (
              <span
                aria-hidden="true"
                className="mx-1 text-slate-300 select-none"
              >
                /
              </span>
            )}
            <Link
              href={href}
              hrefLang={targetLocale}
              aria-current={isActive ? "true" : undefined}
              aria-label={LOCALE_NAMES[targetLocale]}
              className={`px-1 py-0.5 transition-colors ${
                isActive
                  ? "border-b-2 border-[var(--color-primary)] font-bold text-[var(--color-primary)]"
                  : "font-medium text-slate-600 hover:text-[var(--color-heading)]"
              }`}
            >
              {LOCALE_LABELS[targetLocale]}
            </Link>
          </span>
        );
      })}
    </div>
  );
}
