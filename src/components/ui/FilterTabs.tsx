"use client";

export interface FilterTabOption<T extends string = string> {
  value: T;
  label: string;
  count?: number;
}

interface FilterTabsProps<T extends string = string> {
  options: FilterTabOption<T>[];
  value: T;
  onChange: (next: T) => void;
  ariaLabel: string;
  variant?: "segmented" | "underline";
  centered?: boolean;
  className?: string;
}

export function FilterTabs<T extends string = string>({
  options,
  value,
  onChange,
  ariaLabel,
  centered = false,
  className = "",
}: FilterTabsProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`flex flex-wrap items-center gap-6 border-b border-[var(--color-border)] ${
        centered ? "justify-center" : ""
      } ${className}`.trim()}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            aria-pressed={active}
            className={`relative -mb-px inline-flex items-baseline gap-1.5 border-b-2 pb-2.5 text-sm transition-colors duration-[var(--duration-fast)] ${
              active
                ? "border-[var(--color-primary)] font-semibold text-[var(--color-heading)]"
                : "border-transparent font-medium text-[var(--color-muted)] hover:text-[var(--color-heading)]"
            }`}
          >
            <span>{opt.label}</span>
            {typeof opt.count === "number" && (
              <span className="font-mono text-[11px] tabular-nums text-[var(--color-muted)]">
                {opt.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
