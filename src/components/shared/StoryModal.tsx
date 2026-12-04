"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Github,
  Linkedin,
  X,
} from "lucide-react";
import { buildLocalizedHref, type Locale } from "@/lib/i18n/config";
import { resolveLocalizedText } from "@/lib/i18n/dictionaries";
import type { NewsItem, RelatedLink } from "@/lib/content/types";
import { toPublicAssetUrl } from "@/lib/supabase/assets";
import { isExternalHref } from "./CardLink";

interface StoryModalProps {
  item: NewsItem;
  locale: Locale;
  onClose?: () => void;
  /** Render inline inside a preview container without fixed backdrop */
  inline?: boolean;
}

const RELATED_LINKS_HEADING: Record<Locale, string> = {
  en: "Related Links",
  pt: "Links Relacionados",
  es: "Enlaces Relacionados",
};

const DEFAULT_LINK_LABEL: Record<Locale, string> = {
  en: "Reference",
  pt: "Referência",
  es: "Referencia",
};

function getLinkIcon(url: string, label: string) {
  const lower = `${url} ${label}`.toLowerCase();
  if (lower.includes("linkedin.com") || lower.includes("lnkd.in")) {
    return Linkedin;
  }
  if (lower.includes("github.com")) {
    return Github;
  }
  return ExternalLink;
}

export function StoryModal({
  item,
  locale,
  onClose,
  inline = false,
}: StoryModalProps) {
  const [slideIndex, setSlideIndex] = useState(0);

  const title = resolveLocalizedText(item.title, locale);
  const summary = resolveLocalizedText(item.summary, locale);
  const paragraphs = useMemo(
    () =>
      summary
        .split(/\n\n+/)
        .map((p) => p.trim())
        .filter(Boolean),
    [summary]
  );

  // Deduplicated ordered carousel slides: cover image first, followed by additional gallery images
  const slides = useMemo(() => {
    const rawList = [
      ...(item.imageUrl ? [item.imageUrl] : []),
      ...(item.galleryImages ?? []),
    ];
    const seen = new Set<string>();
    const resolved: string[] = [];
    for (const raw of rawList) {
      const url = toPublicAssetUrl(raw);
      if (url && !seen.has(url)) {
        seen.add(url);
        resolved.push(url);
      }
    }
    return resolved;
  }, [item.imageUrl, item.galleryImages]);

  const safeIndex = slides.length > 0 ? slideIndex % slides.length : 0;

  const links: RelatedLink[] = useMemo(() => {
    const explicit = (item.relatedLinks ?? []).filter((l) => l.url.trim());
    if (explicit.length > 0) return explicit;
    if (item.url && item.url.trim()) {
      const lower = item.url.toLowerCase();
      const autoLabel =
        lower.includes("linkedin.com") || lower.includes("lnkd.in")
          ? "LinkedIn Post"
          : lower.includes("github.com")
            ? "GitHub"
            : DEFAULT_LINK_LABEL[locale];
      return [{ label: autoLabel, url: item.url }];
    }
    return [];
  }, [item.relatedLinks, item.url, locale]);

  const goPrev = () => {
    if (slides.length <= 1) return;
    setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    if (slides.length <= 1) return;
    setSlideIndex((prev) => (prev + 1) % slides.length);
  };

  useEffect(() => {
    if (inline) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose?.();
      if (e.key === "ArrowLeft") {
        setSlideIndex((prev) =>
          slides.length > 1 ? (prev - 1 + slides.length) % slides.length : 0
        );
      }
      if (e.key === "ArrowRight") {
        setSlideIndex((prev) =>
          slides.length > 1 ? (prev + 1) % slides.length : 0
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [inline, onClose, slides.length]);

  const modalCard = (
    <div
      onClick={(e) => e.stopPropagation()}
      className={`w-full overflow-y-auto border border-[var(--color-border)] bg-white ${
        inline ? "shadow-[var(--shadow-card)]" : "max-h-[90vh] max-w-2xl shadow-2xl"
      }`}
    >
      {/* Modal Header (matheus.wiki structure) */}
      <div className="flex items-start justify-between gap-4 border-b border-[var(--color-border)] px-6 py-5">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <span className="bg-[var(--color-primary-tint)] px-2 py-0.5 text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
              {item.category || "Update"}
            </span>
            <time className="font-mono text-xs text-[var(--color-muted)]">
              {item.date}
            </time>
          </div>
          <h3
            id="modal-title"
            className="mt-2 text-2xl font-bold leading-snug text-[var(--color-heading)]"
          >
            {title}
          </h3>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-[var(--color-border)] text-[var(--color-muted)] transition-colors hover:bg-[var(--color-surface)] hover:text-[var(--color-heading)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Modal Body: Description -> Photo Carousel -> Related Links */}
      <div className="space-y-6 p-6">
        {paragraphs.length > 0 && (
          <div
            id="modal-description"
            className="space-y-3 text-[16px] leading-[1.75] text-[var(--color-text)]"
          >
            {paragraphs.map((p, idx) => (
              <p key={idx} className="m-0">
                {p}
              </p>
            ))}
          </div>
        )}

        {slides.length > 0 && (
          <div id="modal-gallery" className="space-y-3">
            <div className="relative flex items-center justify-center overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={slides[safeIndex]}
                alt={`${title} - Image ${safeIndex + 1} of ${slides.length}`}
                className="mx-auto max-h-[480px] w-full object-contain"
              />

              {slides.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center bg-black/60 text-white transition-colors hover:bg-black/80"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center bg-black/60 text-white transition-colors hover:bg-black/80"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            {slides.length > 1 && (
              <div
                className="flex items-center justify-center gap-2"
                role="tablist"
                aria-label="Gallery slides"
              >
                {slides.map((_, idx) => {
                  const active = idx === safeIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={`Go to image ${idx + 1}`}
                      onClick={() => setSlideIndex(idx)}
                      className={`h-2.5 w-2.5 rounded-full transition-colors ${
                        active
                          ? "bg-[var(--color-primary)]"
                          : "bg-slate-300 hover:bg-slate-400"
                      }`}
                    />
                  );
                })}
              </div>
            )}
          </div>
        )}

        {links.length > 0 && (
          <div
            id="modal-links"
            className="space-y-2.5 border-t border-[var(--color-border)] pt-5"
          >
            <h4 className="text-sm font-bold uppercase tracking-wider text-[var(--color-heading)]">
              {RELATED_LINKS_HEADING[locale]}
            </h4>

            <div className="space-y-2">
              {links.map((link, idx) => {
                const Icon = getLinkIcon(link.url, link.label);
                const external = isExternalHref(link.url);
                return (
                  <div
                    key={`${link.url}-${idx}`}
                    className="flex flex-wrap items-center gap-2 text-sm"
                  >
                    <Icon
                      className="h-4 w-4 shrink-0 text-[var(--color-primary)]"
                      aria-hidden="true"
                    />
                    <span className="font-semibold text-[var(--color-heading)]">
                      {link.label}:
                    </span>
                    {external ? (
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="break-all text-[var(--color-primary)] hover:underline"
                      >
                        {link.url}
                      </a>
                    ) : (
                      <Link
                        href={buildLocalizedHref(locale, link.url)}
                        onClick={onClose}
                        className="break-all text-[var(--color-primary)] hover:underline"
                      >
                        {link.url}
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  if (inline) {
    return modalCard;
  }

  return (
    <div
      id="modal-template"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
    >
      {modalCard}
    </div>
  );
}
