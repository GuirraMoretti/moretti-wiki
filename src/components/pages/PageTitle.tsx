interface PageTitleProps {
  title: string;
  subtitle?: string;
}

export function PageTitle({ title, subtitle }: PageTitleProps) {
  return (
    <header className="mb-10 border-b-2 border-[var(--color-border)] pb-4">
      <h1 className="text-3xl font-extrabold tracking-tight text-[var(--color-heading)]">
        {title}
      </h1>
      {subtitle && (
        <p className="mt-2 text-base text-[var(--color-muted)]">{subtitle}</p>
      )}
    </header>
  );
}
