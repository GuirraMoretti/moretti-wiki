"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import type { RelatedLink } from "@/lib/content/types";

interface RelatedLinksFieldProps {
  initialLinks?: RelatedLink[];
  onLinksChange?: () => void;
}

interface LinkRow extends RelatedLink {
  key: string;
}

export function RelatedLinksField({
  initialLinks = [],
  onLinksChange,
}: RelatedLinksFieldProps) {
  const [rows, setRows] = useState<LinkRow[]>(() =>
    initialLinks.map((link, idx) => ({
      ...link,
      key: `init-${idx}`,
    }))
  );

  const addRow = () => {
    setRows((prev) => [
      ...prev,
      { key: `row-${Date.now()}-${prev.length}`, label: "", url: "" },
    ]);
    onLinksChange?.();
  };

  const updateRow = (key: string, field: "label" | "url", value: string) => {
    setRows((prev) =>
      prev.map((row) => (row.key === key ? { ...row, [field]: value } : row))
    );
    onLinksChange?.();
  };

  const removeRow = (key: string) => {
    setRows((prev) => prev.filter((row) => row.key !== key));
    onLinksChange?.();
  };

  return (
    <div className="space-y-3 border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-heading)]">
          Related Links (Optional · Shown in Story Modal)
        </span>
        <button
          type="button"
          onClick={addRow}
          className="inline-flex items-center gap-1 border border-[var(--color-border)] bg-white px-2.5 py-1 text-xs font-semibold text-[var(--color-primary)] hover:bg-[var(--color-primary-tint)]"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add Link</span>
        </button>
      </div>

      {rows.length === 0 ? (
        <p className="text-xs text-[var(--color-muted)]">
          No extra links added. If left empty, the main Link URL above is used
          automatically.
        </p>
      ) : (
        <div className="space-y-2">
          {rows.map((row, idx) => (
            <div
              key={row.key}
              className="flex flex-col gap-2 sm:flex-row sm:items-center"
            >
              <input
                type="text"
                name="related_link_label"
                aria-label={`Related link ${idx + 1} label`}
                value={row.label}
                onChange={(e) => updateRow(row.key, "label", e.target.value)}
                placeholder="LinkedIn Post, GitHub, Paper..."
                className="w-full border border-[var(--color-border)] bg-white px-3 py-1.5 text-sm text-[var(--color-heading)] sm:w-44"
              />
              <input
                type="text"
                name="related_link_url"
                aria-label={`Related link ${idx + 1} URL`}
                value={row.url}
                onChange={(e) => updateRow(row.key, "url", e.target.value)}
                placeholder="https://..."
                className="w-full flex-1 border border-[var(--color-border)] bg-white px-3 py-1.5 text-sm text-[var(--color-heading)]"
              />
              <button
                type="button"
                aria-label={`Remove related link ${idx + 1}`}
                onClick={() => removeRow(row.key)}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-[var(--color-border)] bg-white text-red-600 hover:bg-red-50"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
