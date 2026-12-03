import Link from "next/link";

interface SectionHeaderProps {
  title: string;
  viewAllHref?: string;
  viewAllLabel?: string;
}

export function SectionHeader({
  title,
  viewAllHref,
  viewAllLabel,
}: SectionHeaderProps) {
  return (
    <header className="mb-6 flex items-baseline justify-between gap-4 border-b-2 border-[var(--color-border)] pb-2.5">
      <h2 className="text-2xl font-bold text-[var(--color-heading)]">
        {title}
      </h2>
      {viewAllHref && viewAllLabel && (
        <Link
          href={viewAllHref}
          className="whitespace-nowrap text-sm font-medium text-[var(--color-primary)] hover:underline"
        >
          {viewAllLabel}
        </Link>
      )}
    </header>
  );
}
