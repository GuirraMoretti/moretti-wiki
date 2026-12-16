"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Calendar,
  FileText,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  Menu,
  X,
} from "lucide-react";
import {
  NAV_ITEMS,
  buildLocalizedHref,
  type Locale,
} from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { LanguageSwitcher } from "./LanguageSwitcher";

function OrcidIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M8.5 10.5v5.5" />
      <circle cx="8.5" cy="7.5" r="0.6" fill="currentColor" />
      <path d="M12 16v-5.5h2.2a2.75 2.75 0 0 1 0 5.5H12Z" />
    </svg>
  );
}

interface SiteHeaderProps {
  locale: Locale;
  dictionary: Dictionary;
  headline: string;
  email: string;
  calendarUrl?: string;
  linkedinUrl: string;
  githubUrl: string;
  orcidUrl?: string;
  scholarUrl?: string;
}

export function SiteHeader({
  locale,
  dictionary,
  headline,
  email,
  calendarUrl,
  linkedinUrl,
  githubUrl,
  orcidUrl,
  scholarUrl,
}: SiteHeaderProps) {
  const pathname = usePathname() || `/${locale}`;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActiveHref = (href: string, isHome: boolean) => {
    const normalized = pathname.replace(/\/$/, "") || "/";
    if (isHome) {
      return normalized === href;
    }
    return normalized === href || normalized.startsWith(`${href}/`);
  };

  const headerSocials = [
    {
      label: dictionary.footer.github,
      href: githubUrl,
      Icon: Github,
      external: true,
    },
    {
      label: dictionary.footer.linkedin,
      href: linkedinUrl,
      Icon: Linkedin,
      external: true,
    },
    ...(orcidUrl
      ? [
          {
            label: "ORCID",
            href: orcidUrl,
            Icon: OrcidIcon,
            external: true,
          },
        ]
      : []),
    ...(scholarUrl
      ? [
          {
            label: "Google Scholar",
            href: scholarUrl,
            Icon: GraduationCap,
            external: true,
          },
        ]
      : []),
    {
      label: dictionary.nav.cv,
      href: buildLocalizedHref(locale, "/cv"),
      Icon: FileText,
      external: false,
    },
    ...(calendarUrl
      ? [
          {
            label: dictionary.footer.scheduleChat,
            href: calendarUrl,
            Icon: Calendar,
            external: true,
          },
        ]
      : []),
    {
      label: dictionary.footer.email,
      href: `mailto:${email}`,
      Icon: Mail,
      external: false,
    },
  ];

  const renderSocialIcons = (className: string) => (
    <div className={className}>
      {headerSocials.map(({ label, href, Icon, external }) =>
        external ? (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            title={label}
            className="text-slate-600 transition-colors hover:text-[var(--color-primary)]"
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
          </a>
        ) : (
          <Link
            key={label}
            href={href}
            aria-label={label}
            title={label}
            className="text-slate-600 transition-colors hover:text-[var(--color-primary)]"
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
          </Link>
        )
      )}
    </div>
  );

  return (
    <header className="border-b border-[var(--color-border)] bg-[var(--color-bg)]">
      <div className="mx-auto max-w-[1200px] px-6 sm:px-12">
        {/* Desktop Header: matheus.wiki-inspired wide, minimalist centered identity + nav + social icons */}
        <div className="hidden md:block pt-14 pb-10">
          <div className="relative flex flex-col items-center text-center">
            <div className="absolute right-0 top-0">
              <LanguageSwitcher
                locale={locale}
                ariaLabel={dictionary.a11y.languageSwitcher}
              />
            </div>

            <Link
              href={buildLocalizedHref(locale, "")}
              className="text-4xl font-black tracking-[-0.035em] text-[var(--color-heading)] hover:text-[var(--color-primary)] transition-colors"
            >
              {dictionary.site.name}
            </Link>
            <p className="mt-2.5 text-base text-[var(--color-muted)]">
              {headline}
            </p>
          </div>

          <nav
            aria-label={dictionary.a11y.primaryNav}
            className="mt-8 flex flex-wrap items-center justify-center gap-10"
          >
            {NAV_ITEMS.map((item) => {
              const href = buildLocalizedHref(locale, item.segment);
              const active = isActiveHref(href, item.key === "home");

              return (
                <Link
                  key={item.key}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`pb-1.5 text-[15px] transition-colors ${
                    active
                      ? "border-b-2 border-[var(--color-primary)] font-semibold text-[var(--color-primary)]"
                      : "border-b-2 border-transparent font-medium text-[var(--color-text)] hover:text-[var(--color-primary)]"
                  }`}
                >
                  {dictionary.nav[item.key]}
                </Link>
              );
            })}
          </nav>

          {renderSocialIcons("mt-7 flex items-center justify-center gap-8")}
        </div>

        {/* Mobile Header: always shows name, headline, switcher, menu toggle, AND social icons row */}
        <div className="py-5 md:hidden">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <Link
                href={buildLocalizedHref(locale, "")}
                className="block text-xl font-black tracking-tight text-[var(--color-heading)]"
                onClick={() => setMobileMenuOpen(false)}
              >
                {dictionary.site.name}
              </Link>
              <p className="truncate text-xs text-[var(--color-muted)]">
                {headline}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <LanguageSwitcher
                locale={locale}
                ariaLabel={dictionary.a11y.languageSwitcher}
              />
              <button
                type="button"
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-nav-menu"
                aria-label={
                  mobileMenuOpen
                    ? dictionary.a11y.closeMenu
                    : dictionary.a11y.openMenu
                }
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="inline-flex h-10 w-10 items-center justify-center border border-[var(--color-border)] text-[var(--color-heading)] hover:bg-[var(--color-surface)]"
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Menu className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {renderSocialIcons(
            "mt-4 flex items-center justify-center gap-7 border-t border-[var(--color-border)] pt-3.5"
          )}
        </div>

        {mobileMenuOpen && (
          <nav
            id="mobile-nav-menu"
            aria-label={dictionary.a11y.primaryNav}
            className="border-t border-[var(--color-border)] py-3 md:hidden"
          >
            <ul className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const href = buildLocalizedHref(locale, item.segment);
                const active = isActiveHref(href, item.key === "home");

                return (
                  <li key={item.key}>
                    <Link
                      href={href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex min-h-[44px] items-center border-l-2 px-3 text-base transition-colors ${
                        active
                          ? "border-[var(--color-primary)] font-semibold text-[var(--color-primary)]"
                          : "border-transparent font-medium text-[var(--color-text)] hover:bg-[var(--color-surface)]"
                      }`}
                    >
                      {dictionary.nav[item.key]}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}
      </div>
    </header>
  );
}
