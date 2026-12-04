"use client";

import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { PageTitle } from "./PageTitle";
import { SectionHeader } from "@/components/landing/SectionHeader";

interface DesignSystemShowcaseProps {
  locale: Locale;
  dictionary: Dictionary;
}

const COLOR_TOKENS = [
  { name: "--color-bg", label: "Background", hex: "#ffffff" },
  { name: "--color-surface", label: "Surface", hex: "#f8fafc" },
  { name: "--color-border", label: "Border", hex: "#e8e8e8" },
  { name: "--color-heading", label: "Heading", hex: "#252122" },
  { name: "--color-text", label: "Body Text", hex: "#334155" },
  { name: "--color-muted", label: "Muted Text", hex: "#64748b" },
  { name: "--color-primary", label: "Primary Teal", hex: "#0f766e" },
  { name: "--color-primary-tint", label: "Primary Tint", hex: "#e6f4f1" },
];

export function DesignSystemShowcase({
  dictionary,
}: DesignSystemShowcaseProps) {
  return (
    <div className="space-y-12">
      <PageTitle
        title={dictionary.pages.designSystemTitle}
        subtitle={dictionary.pages.designSystemSubtitle}
      />

      <section>
        <SectionHeader title="Color Tokens" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {COLOR_TOKENS.map((token) => (
            <div
              key={token.name}
              className="border border-[var(--color-border)] bg-white p-4"
            >
              <div
                className="h-12 w-full border border-[var(--color-border)]"
                style={{ backgroundColor: `var(${token.name})` }}
              />
              <p className="mt-2.5 text-sm font-bold text-[var(--color-heading)]">
                {token.label}
              </p>
              <p className="font-mono text-xs text-[var(--color-muted)]">
                {token.name}
              </p>
              <p className="mt-0.5 font-mono text-[11px] text-[var(--color-muted)]">
                {token.hex}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <SectionHeader title="Typography" />
        <div className="space-y-4 border border-[var(--color-border)] bg-white p-6">
          <p className="text-3xl font-extrabold text-[var(--color-heading)]">
            Source Sans 3 — Display & Headings
          </p>
          <p className="max-w-[780px] text-[17px] leading-[1.72] text-[var(--color-text)]">
            Clean, minimalist editorial typography with sharp 0px cards,
            hairline borders, and tabular monospace metadata.
          </p>
          <p className="font-mono text-xs text-[var(--color-muted)]">
            2026-04 · DOI: 10.5753/reic.2026.7184
          </p>
        </div>
      </section>
    </div>
  );
}
