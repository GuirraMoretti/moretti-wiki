"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, Moon, Sun } from "lucide-react";
import { buildLocalizedHref, type Locale } from "@/lib/i18n/config";
import {
  resolveLocalizedText,
  type Dictionary,
} from "@/lib/i18n/dictionaries";
import type { BlogPost, SiteProfile } from "@/lib/content/types";
import {
  estimateReadingTimeMinutes,
  formatBlogDate,
  safeBlogImageSrc,
  safeBlogUrlTransform,
} from "@/lib/blog/reading-time";
import { EditorialMarkdown } from "./EditorialMarkdown";
import { ArticleEngagement } from "./ArticleEngagement";

const BLOG_THEME_KEY = "moretti-blog-theme";

interface ArticleFocusReaderProps {
  locale: Locale;
  post: BlogPost;
  profile: SiteProfile;
  dictionary: Dictionary;
}

export function ArticleFocusReader({
  locale,
  post,
  profile,
  dictionary,
}: ArticleFocusReaderProps) {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(BLOG_THEME_KEY);
      if (saved === "dark") setDark(true);
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  const toggleTheme = () => {
    setDark((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(BLOG_THEME_KEY, next ? "dark" : "light");
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  };

  const title = resolveLocalizedText(post.title, locale);
  const body = resolveLocalizedText(post.body, locale);
  const readMins = estimateReadingTimeMinutes(body);
  const formattedDate = formatBlogDate(post.date, locale);
  const authorName = profile.fullName.trim() || dictionary.site.fullName;
  const coverSrc = safeBlogImageSrc(post.imageUrl);
  const blogIndexHref = buildLocalizedHref(locale, "/blog");

  const validRelatedLinks = (post.relatedLinks ?? [])
    .map((link) => ({
      label: link.label,
      url: safeBlogUrlTransform(link.url),
    }))
    .filter((link) => Boolean(link.url));

  return (
    <div
      data-blog-theme={dark ? "dark" : "light"}
      style={{
        fontFamily: "var(--font-source-serif), Georgia, serif",
      }}
      className={`min-h-screen transition-colors duration-200 ${
        dark
          ? "bg-[#111111] text-[#d0d0d0]"
          : "bg-[#fafaf8] text-[#1a1a1a]"
      }`}
    >
      {/* Whisper-clean top bar: ‹ Back to blog + Light/Dark reading toggle */}
      <div className="mx-auto flex max-w-[720px] items-center justify-between px-5 pt-6 sm:px-6 sm:pt-7">
        <Link
          href={blogIndexHref}
          className={`inline-flex items-center gap-1 font-sans text-[13px] font-semibold uppercase tracking-[0.05em] transition-colors ${
            dark
              ? "text-[#777777] hover:text-[#f0f0f0]"
              : "text-[#888888] hover:text-[#1a1a1a]"
          }`}
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{dictionary.blog.backToBlog}</span>
        </Link>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={dictionary.blog.toggleTheme}
          aria-pressed={dark}
          title={dictionary.blog.toggleTheme}
          className={`inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors ${
            dark
              ? "border-[#333333] bg-[#1a1a1a] text-[#d0d0d0] hover:border-[#666666]"
              : "border-[#dddddd] bg-white text-[#1a1a1a] hover:border-[#1a1a1a]"
          }`}
        >
          {dark ? (
            <Sun className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Hero Header: wide 928px cover banner OR classic 720px serif header */}
      {coverSrc ? (
        <header className="mx-auto mt-6 mb-8 max-w-[928px] px-4 sm:mt-8 sm:mb-10 sm:px-6">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl sm:aspect-[16/9] sm:rounded-2xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={coverSrc}
              alt={title}
              className="block h-full w-full object-cover object-center"
            />
            <div
              className="absolute inset-x-0 bottom-0 flex flex-col justify-end px-5 pb-5 pt-16 sm:px-9 sm:pb-9 sm:pt-28"
              style={{
                background:
                  "linear-gradient(to top, rgba(10,14,24,0.86), rgba(10,14,24,0.42) 60%, rgba(10,14,24,0))",
              }}
            >
              <h1
                style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
                className="m-0 text-[26px] font-bold leading-[1.12] tracking-[-0.02em] text-white sm:text-[44px]"
              >
                {title}
              </h1>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 font-sans text-[12px] uppercase tracking-[0.04em] text-white/85 sm:text-[14px]">
                <time>{formattedDate}</time>
                <span>{authorName}</span>
                <span>
                  {readMins} {dictionary.blog.minRead}
                </span>
              </div>
            </div>
          </div>
        </header>
      ) : (
        <header
          className={`mx-auto mt-10 max-w-[720px] border-b px-5 pb-7 sm:mt-16 sm:px-6 sm:pb-8 ${
            dark ? "border-[#333333]" : "border-[#1a1a1a]"
          }`}
        >
          <h1
            style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
            className={`m-0 text-[32px] font-bold leading-[1.15] tracking-[-0.02em] sm:text-[50px] ${
              dark ? "text-[#f0f0f0]" : "text-[#1a1a1a]"
            }`}
          >
            {title}
          </h1>
          <div
            className={`mt-4 flex flex-wrap gap-x-6 gap-y-1 font-sans text-[13px] uppercase tracking-[0.04em] ${
              dark ? "text-[#777777]" : "text-[#666666]"
            }`}
          >
            <time>{formattedDate}</time>
            <span>{authorName}</span>
            <span>
              {readMins} {dictionary.blog.minRead}
            </span>
          </div>
        </header>
      )}

      {/* Centered 720px Single-Column Essay Body */}
      <article className="mx-auto min-w-0 max-w-[720px] px-5 pt-6 pb-24 text-[17.5px] leading-[1.75] sm:px-6 sm:pt-10 sm:pb-32 sm:text-[19px]">
        <EditorialMarkdown
          content={body}
          dark={dark}
          copyLabel={dictionary.blog.copyCode}
          copiedLabel={dictionary.blog.copied}
          closeImageLabel={dictionary.blog.closeImage}
          clickToZoomLabel={dictionary.blog.clickToZoom}
        />

        {/* Optional Related Links */}
        {validRelatedLinks.length > 0 && (
          <section
            aria-label={dictionary.blog.relatedLinks}
            className={`mt-12 border-t pt-6 font-sans ${
              dark ? "border-[#2c2c2c]" : "border-[#dddddd]"
            }`}
          >
            <h2
              className={`mb-3 text-xs font-semibold uppercase tracking-[0.06em] ${
                dark ? "text-[#8a8a8a]" : "text-[#666666]"
              }`}
            >
              {dictionary.blog.relatedLinks}
            </h2>
            <ul className="flex flex-wrap gap-2">
              {validRelatedLinks.map((link, idx) => {
                const isExternal = /^https?:\/\//i.test(link.url);
                return (
                  <li key={`${link.url}-${idx}`}>
                    {isExternal ? (
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-1 border px-3 py-1 text-sm font-medium transition-colors ${
                          dark
                            ? "border-[#333333] text-[#d0d0d0] hover:border-[#f0f0f0] hover:text-[#f0f0f0]"
                            : "border-[#dddddd] text-[#1a1a1a] hover:border-[#1a1a1a]"
                        }`}
                      >
                        <span>{link.label}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ) : (
                      <Link
                        href={buildLocalizedHref(locale, link.url)}
                        className={`inline-flex items-center gap-1 border px-3 py-1 text-sm font-medium transition-colors ${
                          dark
                            ? "border-[#333333] text-[#d0d0d0] hover:border-[#f0f0f0] hover:text-[#f0f0f0]"
                            : "border-[#dddddd] text-[#1a1a1a] hover:border-[#1a1a1a]"
                        }`}
                      >
                        <span>{link.label}</span>
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* Editorial Thumbs Up + Rate-Limited Comments */}
        <ArticleEngagement
          slug={post.slug}
          locale={locale}
          dark={dark}
          dictionary={dictionary}
        />

        {/* Minimal Author Signature (replaces full site footer in focus mode) */}
        <footer
          className={`mt-16 flex flex-wrap items-center justify-between gap-3 border-t pt-6 font-sans text-sm ${
            dark
              ? "border-[#2c2c2c] text-[#777777]"
              : "border-[#dddddd] text-[#888888]"
          }`}
        >
          <span>{authorName}</span>
          <div className="flex flex-wrap items-center gap-x-2">
            <Link
              href={blogIndexHref}
              className={`transition-colors hover:underline ${
                dark ? "text-[#999999] hover:text-[#f0f0f0]" : "text-[#555555] hover:text-[#1a1a1a]"
              }`}
            >
              {dictionary.nav.blog}
            </Link>
            {profile.githubUrl && (
              <>
                <span aria-hidden="true" className="opacity-50">·</span>
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`transition-colors hover:underline ${
                    dark ? "text-[#999999] hover:text-[#f0f0f0]" : "text-[#555555] hover:text-[#1a1a1a]"
                  }`}
                >
                  {dictionary.footer.github}
                </a>
              </>
            )}
            {profile.linkedinUrl && (
              <>
                <span aria-hidden="true" className="opacity-50">·</span>
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`transition-colors hover:underline ${
                    dark ? "text-[#999999] hover:text-[#f0f0f0]" : "text-[#555555] hover:text-[#1a1a1a]"
                  }`}
                >
                  {dictionary.footer.linkedin}
                </a>
              </>
            )}
            {profile.email && (
              <>
                <span aria-hidden="true" className="opacity-50">·</span>
                <a
                  href={`mailto:${profile.email}`}
                  className={`transition-colors hover:underline ${
                    dark ? "text-[#999999] hover:text-[#f0f0f0]" : "text-[#555555] hover:text-[#1a1a1a]"
                  }`}
                >
                  {dictionary.footer.email}
                </a>
              </>
            )}
          </div>
        </footer>
      </article>
    </div>
  );
}
