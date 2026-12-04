import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

interface SectionHeaderProps {
  id?: string;
  subtitle?: string;
  title: string;
  viewAllHref?: string;
  viewAllLabel?: string;
}

export function SectionHeader({
  id,
  subtitle,
  title,
  viewAllHref,
  viewAllLabel,
}: SectionHeaderProps) {
  return (
    <header
      id={id}
      className="mb-8 flex items-baseline justify-between gap-4 border-b border-[var(--color-border)] pb-4"
    >
      <div className="min-w-0">
        <h2 className="text-[22px] font-semibold tracking-[-0.025em] text-[var(--color-heading)] sm:text-2xl">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-1 text-sm text-[var(--color-muted)]">{subtitle}</p>
        )}
      </div>

      {viewAllHref && viewAllLabel && (
        <Link
          href={viewAllHref}
          className="group inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-sm font-medium text-[var(--color-muted)] transition-colors duration-[var(--duration-fast)] hover:text-[var(--color-primary)]"
        >
          <span>{viewAllLabel}</span>
          <ArrowUpRight
            className="ds-arrow-glide h-3.5 w-3.5"
            aria-hidden="true"
          />
        </Link>
      )}
    </header>
  );
}
