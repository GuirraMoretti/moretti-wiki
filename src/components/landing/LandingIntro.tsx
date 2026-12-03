import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { buildLocalizedHref, type Locale } from "@/lib/i18n/config";
import {
  resolveLocalizedText,
  type Dictionary,
} from "@/lib/i18n/dictionaries";
import type { SiteProfile } from "@/lib/content/types";

interface LandingIntroProps {
  locale: Locale;
  profile: SiteProfile;
  dictionary: Dictionary;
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
}: LandingIntroProps) {
  const bio = resolveLocalizedText(profile.bio, locale);
  const callout = resolveLocalizedText(profile.callout, locale);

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

        <div className="bg-[var(--color-primary-tint)] px-5 py-4 text-[16px] leading-[1.65] text-[var(--color-heading)]">
          <p className="m-0">
            {renderInlineBold(callout)}{" "}
            <span>{dictionary.landing.contactPrompt} </span>
            <a
              href={`mailto:${profile.email}`}
              className="font-bold text-[var(--color-primary)] underline underline-offset-2 hover:text-[var(--color-primary-hover)]"
            >
              {profile.email}
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
