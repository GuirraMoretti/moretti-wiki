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

export function LandingIntro({
  locale,
  profile,
  dictionary,
}: LandingIntroProps) {
  const bio = resolveLocalizedText(profile.bio, locale);
  const callout = resolveLocalizedText(profile.callout, locale);

  return (
    <section aria-label={profile.fullName} className="flex flex-col gap-7 md:flex-row md:items-start md:gap-10">
      {/* Sharp photo slot — ready for headshot upload */}
      <div className="shrink-0">
        {profile.headshotUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={profile.headshotUrl}
            alt={profile.fullName}
            className="h-36 w-36 border border-[var(--color-border)] object-cover md:h-48 md:w-48"
          />
        ) : (
          <div
            role="img"
            aria-label={`${profile.fullName} — ${dictionary.landing.photoPlaceholder}`}
            className="flex h-36 w-36 flex-col items-center justify-center border border-dashed border-slate-300 bg-[var(--color-surface)] text-center md:h-48 md:w-48"
          >
            <span className="text-2xl font-bold tracking-tight text-slate-400">
              GM
            </span>
            <span className="mt-1 px-2 text-[11px] font-medium uppercase tracking-wider text-slate-400">
              {dictionary.landing.photoPlaceholder}
            </span>
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1 space-y-5">
        <p className="text-[16px] leading-[1.7] text-[var(--color-text)]">
          {bio}{" "}
          <Link
            href={buildLocalizedHref(locale, "/about")}
            className="inline-flex items-center gap-0.5 whitespace-nowrap font-semibold text-[var(--color-primary)] hover:underline"
          >
            <span>{dictionary.landing.moreAboutMe}</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </p>

        <div className="bg-[var(--color-primary-tint)] px-5 py-4 text-[15px] leading-relaxed text-[var(--color-heading)]">
          <p className="m-0">
            {callout}{" "}
            <span>{dictionary.landing.contactPrompt} </span>
            <a
              href={`mailto:${profile.email}`}
              className="font-semibold text-[var(--color-primary)] underline underline-offset-2 hover:text-[var(--color-primary-hover)]"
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
