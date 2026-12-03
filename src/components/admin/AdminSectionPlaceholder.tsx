interface AdminSectionPlaceholderProps {
  title: string;
}

export function AdminSectionPlaceholder({
  title,
}: AdminSectionPlaceholderProps) {
  return (
    <section className="space-y-4">
      <header className="border-b-2 border-[var(--color-border)] pb-4">
        <h1 className="text-2xl font-extrabold text-[var(--color-heading)]">
          {title}
        </h1>
      </header>
      <div className="border border-[var(--color-border)] bg-white p-6 text-sm text-[var(--color-text)]">
        Full multilingual (EN / PT / ES) CRUD editor for{" "}
        <strong>{title}</strong> will be implemented in Story 6.
      </div>
    </section>
  );
}
