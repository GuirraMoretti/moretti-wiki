"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { PublicationItem } from "@/lib/content/types";
import {
  deletePublicationAction,
  savePublicationAction,
  togglePublishedAction,
  type CrudActionResult,
} from "@/app/admin/(protected)/crud-actions";
import { LocalizedField } from "./LocalizedField";
import { ThumbnailField } from "./ThumbnailField";

interface ResearchManagerProps {
  items: PublicationItem[];
}

export function ResearchManager({ items }: ResearchManagerProps) {
  const router = useRouter();
  const [editing, setEditing] = useState<PublicationItem | "new" | null>(null);
  const [feedback, setFeedback] = useState<CrudActionResult | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (formData: FormData) => {
    startTransition(async () => {
      const res = await savePublicationAction(formData);
      setFeedback(res);
      if (res.ok) {
        setEditing(null);
        router.refresh();
      }
    });
  };

  const handleDelete = (id: string) => {
    if (!window.confirm("Delete this publication?")) return;
    startTransition(async () => {
      const res = await deletePublicationAction(id);
      setFeedback(res);
      if (res.ok) router.refresh();
    });
  };

  const handleToggle = (item: PublicationItem) => {
    startTransition(async () => {
      const res = await togglePublishedAction(
        "publications",
        item.id,
        !item.published
      );
      if (!res.ok) setFeedback(res);
      else router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between border-b-2 border-[var(--color-border)] pb-4">
        <h1 className="text-2xl font-extrabold text-[var(--color-heading)]">
          Research & Publications ({items.length})
        </h1>
        <button
          type="button"
          onClick={() => {
            setFeedback(null);
            setEditing("new");
          }}
          className="bg-[var(--color-primary)] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[var(--color-primary-hover)]"
        >
          + Add New
        </button>
      </header>

      {feedback?.error && (
        <div role="alert" className="border border-red-300 bg-red-50 p-3 text-sm text-red-800">
          {feedback.error}
        </div>
      )}
      {feedback?.ok && feedback.message && (
        <div role="status" className="border border-teal-300 bg-[var(--color-primary-tint)] p-3 text-sm text-[var(--color-primary)]">
          {feedback.message}
        </div>
      )}

      {editing && (
        <form
          key={editing === "new" ? "new" : editing.id}
          action={handleSubmit}
          className="space-y-4 border border-[var(--color-border)] bg-white p-6"
        >
          <h2 className="text-base font-bold text-[var(--color-heading)]">
            {editing === "new" ? "New Publication" : "Edit Publication"}
          </h2>
          {editing !== "new" && <input type="hidden" name="id" value={editing.id} />}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-heading)]">
                Venue *
              </label>
              <input
                name="venue"
                type="text"
                required
                placeholder="IHC 2026 · Poster"
                defaultValue={editing === "new" ? "" : editing.venue}
                className="mt-1.5 block w-full border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-heading)]">
                Year *
              </label>
              <input
                name="year"
                type="text"
                required
                defaultValue={editing === "new" ? "2026" : editing.year}
                className="mt-1.5 block w-full border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-heading)]">
                Order
              </label>
              <input
                name="display_order"
                type="number"
                defaultValue={editing === "new" ? items.length + 1 : editing.displayOrder}
                className="mt-1.5 block w-full border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <LocalizedField
            name="title"
            label="Title"
            defaultValue={editing === "new" ? null : editing.title}
          />
          <LocalizedField
            name="summary"
            label="Abstract / Summary"
            defaultValue={editing === "new" ? null : editing.summary}
            multiline
            rows={4}
          />

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-heading)]">
              DOI or Repository URL
            </label>
            <input
              name="doi_or_url"
              type="text"
              placeholder="https://doi.org/..."
              defaultValue={editing === "new" ? "" : editing.doiOrUrl ?? ""}
              className="mt-1.5 block w-full border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <LocalizedField
            name="link_label"
            label="Link Label (Optional)"
            defaultValue={editing === "new" ? null : editing.linkLabel ?? null}
            required={false}
          />
          <LocalizedField
            name="badge"
            label="Award / Distinction Badge (Optional)"
            defaultValue={editing === "new" ? null : editing.badge ?? null}
            required={false}
          />

          <ThumbnailField
            currentImageUrl={editing === "new" ? null : editing.imageUrl}
          />

          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-[var(--color-heading)]">
              <input
                type="checkbox"
                name="published"
                defaultChecked={editing === "new" ? true : editing.published}
              />
              <span>Published</span>
            </label>

            {editing === "new" && (
              <label className="inline-flex items-center gap-2 text-sm font-medium text-[var(--color-primary)]">
                <input type="checkbox" name="also_post_news" />
                <span>Also post to Recent News</span>
              </label>
            )}
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={isPending}
              className="bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--color-primary-hover)] disabled:opacity-60"
            >
              {isPending ? "Saving..." : "Save"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[var(--color-text)] hover:bg-[var(--color-surface)]"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {items.length === 0 ? (
        <p className="border border-[var(--color-border)] bg-white p-6 text-sm text-[var(--color-muted)]">
          No publications yet.
        </p>
      ) : (
        <div className="divide-y divide-[var(--color-border)] border border-[var(--color-border)] bg-white">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs text-[var(--color-muted)]">
                    #{item.displayOrder} · {item.venue} ({item.year})
                  </span>
                  <span
                    className={`px-2 py-0.5 text-[11px] font-semibold uppercase ${
                      item.published
                        ? "bg-[var(--color-primary-tint)] text-[var(--color-primary)]"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {item.published ? "Published" : "Draft"}
                  </span>
                </div>
                <p className="mt-1 font-semibold text-[var(--color-heading)]">
                  {item.title.en}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2 text-xs">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleToggle(item)}
                  className="border border-slate-300 px-2.5 py-1 font-medium text-[var(--color-text)] hover:bg-[var(--color-surface)]"
                >
                  {item.published ? "Unpublish" : "Publish"}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(item)}
                  className="border border-slate-300 px-2.5 py-1 font-medium text-[var(--color-heading)] hover:bg-[var(--color-surface)]"
                >
                  Edit
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleDelete(item.id)}
                  className="border border-red-200 px-2.5 py-1 font-medium text-red-700 hover:bg-red-50"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
