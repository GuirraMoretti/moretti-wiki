import Link from "next/link";
import type { ReactNode } from "react";
import { buildLocalizedHref, type Locale } from "@/lib/i18n/config";

interface CardLinkProps {
  href?: string;
  locale: Locale;
  className?: string;
  children: ReactNode;
}

export function isExternalHref(href: string): boolean {
  return /^https?:\/\//i.test(href) || href.startsWith("mailto:");
}

export function CardLink({ href, locale, className, children }: CardLinkProps) {
  if (!href) {
    return <div className={className}>{children}</div>;
  }

  if (isExternalHref(href)) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
      >
        {children}
      </a>
    );
  }

  const normalized = href.startsWith("/") ? href : `/${href}`;
  const localized = buildLocalizedHref(locale, normalized);

  return (
    <Link href={localized} className={className}>
      {children}
    </Link>
  );
}
