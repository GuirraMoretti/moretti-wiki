import type { ReactNode } from "react";
import type { Locale } from "@/lib/i18n/config";
import {
  getDictionary,
  resolveLocalizedText,
} from "@/lib/i18n/dictionaries";
import {
  DEFAULT_CALENDAR_URL,
  EMPTY_PROFILE,
  type SiteProfile,
} from "@/lib/content/types";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { SiteShellChrome } from "./SiteShellChrome";

interface SiteShellProps {
  locale: Locale;
  profile?: SiteProfile;
  children: ReactNode;
}

export function SiteShell({
  locale,
  profile = EMPTY_PROFILE,
  children,
}: SiteShellProps) {
  const dictionary = getDictionary(locale);
  const headline =
    resolveLocalizedText(profile.headline, locale) || dictionary.site.headline;
  const calendarUrl =
    profile.calendarUrl === undefined
      ? DEFAULT_CALENDAR_URL
      : (profile.calendarUrl ?? undefined);

  return (
    <SiteShellChrome
      skipToContentLabel={dictionary.a11y.skipToContent}
      header={
        <SiteHeader
          locale={locale}
          dictionary={dictionary}
          headline={headline}
          email={profile.email}
          linkedinUrl={profile.linkedinUrl}
          githubUrl={profile.githubUrl}
          orcidUrl={profile.orcidUrl}
          scholarUrl={profile.scholarUrl}
        />
      }
      footer={
        <SiteFooter
          dictionary={dictionary}
          email={profile.email}
          calendarUrl={calendarUrl}
          linkedinUrl={profile.linkedinUrl}
          githubUrl={profile.githubUrl}
          orcidUrl={profile.orcidUrl}
          scholarUrl={profile.scholarUrl}
        />
      }
    >
      {children}
    </SiteShellChrome>
  );
}
