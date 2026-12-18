"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

const BLOG_ARTICLE_PATH_RE = /^\/(en|pt|es)\/blog\/[^/]+\/?$/;

export function isBlogArticleFocusPath(pathname: string | null): boolean {
  if (!pathname) return false;
  return BLOG_ARTICLE_PATH_RE.test(pathname);
}

interface SiteShellChromeProps {
  skipToContentLabel: string;
  header: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}

export function SiteShellChrome({
  skipToContentLabel,
  header,
  footer,
  children,
}: SiteShellChromeProps) {
  const pathname = usePathname();
  const isFocusMode = isBlogArticleFocusPath(pathname);

  if (isFocusMode) {
    return (
      <div className="min-h-screen">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-[var(--color-primary)] focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
        >
          {skipToContentLabel}
        </a>
        <main id="main-content">{children}</main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg)] text-[var(--color-text)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-[var(--color-primary)] focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        {skipToContentLabel}
      </a>

      {header}

      <main
        id="main-content"
        className="mx-auto w-full max-w-[1200px] flex-1 px-6 py-12 sm:px-12 md:py-16"
      >
        {children}
      </main>

      {footer}
    </div>
  );
}
