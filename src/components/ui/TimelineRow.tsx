import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import { CardLink } from "@/components/shared/CardLink";

interface TimelineRowProps {
  locale: Locale;
  href?: string | null;
  dateLabel: string;
  metaLabel?: string;
  leading?: ReactNode;
  title: string;
  summary?: string;
  trailing?: ReactNode;
}

export function TimelineRow({
  locale,
  href,
  dateLabel,
  metaLabel,
  leading,
  title,
  summary,
  trailing,
}: TimelineRowProps) {
  return (
    <CardLink
      href={href ?? undefined}
      locale={locale}
      className="group flex flex-col gap-2 py-5 transition-colors duration-[var(--duration-fast)] hover:bg-[var(--color-surface-subtle)]/60 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8 sm:px-3"
    >
      <div className="flex min-w-0 flex-1 items-baseline gap-5">
        <time className="w-[78px] shrink-0 font-mono text-xs tabular-nums text-[var(--color-muted)]">
          {dateLabel}
        </time>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            {leading && <span className="shrink-0 self-center">{leading}</span>}
            <span className="inline-flex items-center gap-1.5 text-base font-semibold leading-snug text-[var(--color-heading)] transition-colors group-hover:text-[var(--color-primary)]">
              <span>{title}</span>
              {href && (
                <ArrowUpRight
                  className="ds-arrow-glide h-4 w-4 shrink-0 text-[var(--color-muted)] group-hover:text-[var(--color-primary)]"
                  aria-hidden="true"
                />
              )}
            </span>
            {metaLabel && (
              <span className="font-mono text-xs text-[var(--color-primary)]">
                {metaLabel}
              </span>
            )}
          </div>
          {summary && (
            <p className="mt-2 text-[15px] leading-[1.7] text-[var(--color-muted)]">
              {summary}
            </p>
          )}
        </div>
      </div>

      {trailing && <div className="shrink-0">{trailing}</div>}
    </CardLink>
  );
}
