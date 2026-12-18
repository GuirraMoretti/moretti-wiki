import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import { buildLocalizedHref, type Locale } from "@/lib/i18n/config";
import {
  resolveLocalizedText,
  type Dictionary,
} from "@/lib/i18n/dictionaries";
import {
  DEFAULT_CALENDAR_URL,
  type SiteProfile,
} from "@/lib/content/types";

interface LandingIntroProps {
  locale: Locale;
  profile: SiteProfile;
  dictionary: Dictionary;
  calendarUrl?: string | null;
}

/**
 * Safely renders **bold** markdown segments as <strong> without dangerouslySetInnerHTML.
 */
function renderInlineBold(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={index} className="font-bold text-[var(--color-heading)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={index}>{part}</span>;
  });
}

export function LandingIntro({
  locale,
  profile,
  dictionary,
  calendarUrl,
}: LandingIntroProps) {
  const bio = resolveLocalizedText(profile.bio, locale);
  const callout = resolveLocalizedText(profile.callout, locale);
  const email = profile.email.trim();

  const resolvedCalendarUrl = (
    calendarUrl !== undefined
      ? calendarUrl
      : profile.calendarUrl !== undefined
        ? profile.calendarUrl
        : DEFAULT_CALENDAR_URL
  )?.trim();

  const hasEmail = Boolean(email);
  const hasCalendar = Boolean(resolvedCalendarUrl);
  const showContactRow = hasEmail || hasCalendar;

  return (
    <section
      aria-label={profile.fullName}
      className="flex flex-col items-start gap-7 md:flex-row md:items-stretch md:gap-10"
    >
      {/* Balanced portrait column */}
      <div className="shrink-0">
        {profile.headshotUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={
              profile.headshotUrl.startsWith("/")
                ? profile.headshotUrl
                : "/api/headshot"
            }
            alt={profile.fullName}
            width={220}
            height={250}
            className="block h-[210px] w-[185px] rounded-xl border border-[var(--color-border)] object-cover object-top shadow-[var(--shadow-card)] md:h-[250px] md:w-[220px]"
          />
        ) : (
          <div
            role="img"
            aria-label={`${profile.fullName} — ${dictionary.landing.photoPlaceholder}`}
            className="flex h-[210px] w-[185px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-[var(--color-surface)] text-center md:h-[250px] md:w-[220px]"
          >
            <span className="text-3xl font-bold tracking-tight text-slate-400">
              GM
            </span>
            <span className="mt-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {dictionary.landing.photoPlaceholder}
            </span>
          </div>
        )}
      </div>

      {/* Text & callout column aligned evenly with portrait */}
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-5">
        <p className="m-0 text-[17px] leading-[1.72] text-[var(--color-text)]">
          {renderInlineBold(bio)}{" "}
          <Link
            href={buildLocalizedHref(locale, "/about")}
            className="inline-flex items-center gap-0.5 whitespace-nowrap font-bold text-[var(--color-primary)] hover:underline"
          >
            <span>{dictionary.landing.moreAboutMe}</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </p>

        <div className="bg-[var(--color-primary-tint)] px-5 py-4 text-[15.5px] leading-[1.65] text-[var(--color-heading)]">
          {callout && <p className="m-0">{renderInlineBold(callout)}</p>}

          {showContactRow && (
            <div
              className={`${
                callout
                  ? "mt-3 border-t border-[var(--color-primary)]/20 pt-3"
                  : ""
              } flex flex-wrap items-center gap-x-2.5 gap-y-2`}
            >
              {hasEmail && (
                <span className="text-[14.5px] text-[var(--color-text)]">
                  <span>{dictionary.landing.contactPrompt} </span>
                  <a
                    href={`mailto:${email}`}
                    className="font-bold text-[var(--color-primary)] underline underline-offset-2 hover:text-[var(--color-primary-hover)]"
                  >
                    {email}
                  </a>
                </span>
              )}

              {hasEmail && hasCalendar && (
                <span className="text-sm text-[var(--color-muted)]">
                  {dictionary.landing.orConnector}
                </span>
              )}

              {hasCalendar && (
                <a
                  href={resolvedCalendarUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 whitespace-nowrap border border-[var(--color-primary)] bg-white px-2.5 py-1 text-[13px] font-bold leading-tight text-[var(--color-primary)] transition-colors hover:bg-[var(--color-primary)] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]"
                >
                  <span
                    aria-hidden="true"
                    className="h-[7px] w-[7px] shrink-0 bg-current"
                  />
                  <span>{dictionary.landing.openForChat}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
