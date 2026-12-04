import type { ReactNode } from "react";
import type { Locale } from "@/lib/i18n/config";
import { CardLink } from "@/components/shared/CardLink";

interface SurfaceCardProps {
  children: ReactNode;
  href?: string | null;
  locale?: Locale;
  interactive?: boolean;
  onClick?: () => void;
  className?: string;
}

const BASE_SURFACE =
  "rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-card)]";

export function SurfaceCard({
  children,
  href,
  locale,
  interactive = false,
  onClick,
  className = "",
}: SurfaceCardProps) {
  const interactiveClasses =
    interactive || href || onClick ? "group ds-card-interactive" : "";
  const combined = `${BASE_SURFACE} ${interactiveClasses} ${className}`.trim();

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`${combined} text-left`}
      >
        {children}
      </button>
    );
  }

  if (href !== undefined && locale) {
    return (
      <CardLink href={href ?? undefined} locale={locale} className={combined}>
        {children}
      </CardLink>
    );
  }

  return <article className={combined}>{children}</article>;
}
