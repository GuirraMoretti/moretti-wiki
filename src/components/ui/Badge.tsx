import type { ReactNode } from "react";

export type BadgeVariant = "accent" | "neutral" | "outline";

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  mono?: boolean;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  accent:
    "border border-transparent bg-[var(--color-primary-tint)] text-[var(--color-primary)]",
  neutral:
    "border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--color-text)]",
  outline:
    "border border-[var(--color-border)] bg-transparent text-[var(--color-muted)]",
};

export function Badge({
  children,
  variant = "neutral",
  mono = false,
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-[var(--radius-sm)] px-2 py-0.5 text-[11px] font-medium leading-5 ${
        mono ? "font-mono tabular-nums" : "tracking-wide"
      } ${VARIANT_CLASSES[variant]} ${className}`.trim()}
    >
      {children}
    </span>
  );
}
