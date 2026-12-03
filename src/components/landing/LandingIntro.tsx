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
    <section aria-label={profile.fullName} className="flow-root">
      {/* matheus.wiki-style left-floated headshot (stacked on narrow mobile) */}
      {profile.headshotUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={
            profile.headshotUrl.startsWith("/")
              ? profile.headshotUrl
              : "/api/headshot"
          }
          alt={profile.fullName}
          width={175}
          height={185}
          className="mb-5 block h-[185px] w-[175px] border border-[var(--color-border)] object-cover shadow-[var(--shadow-card)] sm:float-left sm:mb-2 sm:mr-7 sm:mt-1"
        />
      ) : (
        <div
          role="img"
          aria-label={`${profile.fullName} — ${dictionary.landing.photoPlaceholder}`}
          className="mb-5 flex h-[185px] w-[175px] flex-col items-center justify-center border border-dashed border-slate-300 bg-[var(--color-surface)] text-center sm:float-left sm:mb-2 sm:mr-7 sm:mt-1"
        >
          <span className="text-2xl font-bold tracking-tight text-slate-400">
            GM
          </span>
          <span className="mt-1 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {dictionary.landing.photoPlaceholder}
          </span>
        </div>
      )}

      <p className="m-0 text-[17px] leading-[1.7] text-[var(--color-text)]">
        {renderInlineBold(bio)}{" "}
        <Link
          href={buildLocalizedHref(locale, "/about")}
          className="inline-flex items-center gap-0.5 whitespace-nowrap font-bold text-[var(--color-primary)] hover:underline"
        >
          <span>{dictionary.landing.moreAboutMe}</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </p>

      {/* Callout sits cleanly in the text column next to the floated headshot (overflow-hidden BFC, matching matheus.wiki) */}
      <div className="mt-4 overflow-hidden bg-[var(--color-primary-tint)] px-5 py-4 text-[16px] leading-[1.65] text-[var(--color-heading)]">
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
    </section>
  );
}
