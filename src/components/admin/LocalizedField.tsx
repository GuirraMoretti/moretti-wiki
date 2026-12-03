"use client";

import { useState } from "react";
import { LOCALES, LOCALE_LABELS, type Locale } from "@/lib/i18n/config";
import type { LocalizedString } from "@/lib/content/types";

interface LocalizedFieldProps {
  name: string;
  label: string;
  defaultValue?: LocalizedString | null;
  multiline?: boolean;
  rows?: number;
  required?: boolean;
}

export function LocalizedField({
  name,
  label,
  defaultValue,
  multiline = false,
  rows = 3,
  required = true,
}: LocalizedFieldProps) {
  const [activeLocale, setActiveLocale] = useState<Locale>("en");

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-heading)]">
          {label}
          {required && <span className="ml-0.5 text-red-600">*</span>}
        </span>

        <div
          role="tablist"
          aria-label={`${label} languages`}
          className="inline-flex items-center gap-2 text-xs"
        >
          {LOCALES.map((loc) => {
            const active = loc === activeLocale;
            return (
              <button
                key={loc}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveLocale(loc)}
                className={`px-1.5 py-0.5 transition-colors ${
                  active
                    ? "border-b-2 border-[var(--color-primary)] font-bold text-[var(--color-primary)]"
                    : "border-b-2 border-transparent font-medium text-slate-500 hover:text-[var(--color-heading)]"
                }`}
              >
                {LOCALE_LABELS[loc]}
              </button>
            );
          })}
        </div>
      </div>

      {LOCALES.map((loc) => {
        const isCurrent = loc === activeLocale;
        const fieldName = `${name}_${loc}`;
        const initial = defaultValue?.[loc] ?? "";
        const placeholder =
          loc === "en"
            ? `${label} (English)`
            : `${label} (${LOCALE_LABELS[loc]} — optional, falls back to EN)`;

        const sharedClasses =
          "block w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[var(--color-heading)] focus:border-[var(--color-primary)] focus:outline-none";

        return (
          <div key={loc} className={isCurrent ? "block" : "hidden"}>
            {multiline ? (
              <textarea
                name={fieldName}
                aria-label={`${label} (${LOCALE_LABELS[loc]})`}
                defaultValue={initial}
                rows={rows}
                required={required && loc === "en"}
                placeholder={placeholder}
                className={sharedClasses}
              />
            ) : (
              <input
                type="text"
                name={fieldName}
                aria-label={`${label} (${LOCALE_LABELS[loc]})`}
                defaultValue={initial}
                required={required && loc === "en"}
                placeholder={placeholder}
                className={sharedClasses}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
