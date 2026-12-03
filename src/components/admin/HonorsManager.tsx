"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { HonorItem } from "@/lib/content/types";
import {
  deleteHonorAction,
  saveHonorAction,
  togglePublishedAction,
  type CrudActionResult,
} from "@/app/admin/(protected)/crud-actions";
import { LocalizedField } from "./LocalizedField";
import { ThumbnailField } from "./ThumbnailField";

interface HonorsManagerProps {
  items: HonorItem[];
}

export function HonorsManager({ items }: HonorsManagerProps) {
  const router = useRouter();
  const [editing, setEditing] = useState<HonorItem | "new" | null>(null);
  const [feedback, setFeedback] = useState<CrudActionResult | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (formData: FormData) => {
    startTransition(async () => {
      const res = await saveHonorAction(formData);
      setFeedback(res);
      if (res.ok) {
        setEditing(null);
        router.refresh();
      }
    });
  };

  const handleDelete = (id: string) => {
    if (!window.confirm("Delete this honor?")) return;
    startTransition(async () => {
      const res = await deleteHonorAction(id);
      setFeedback(res);
      if (res.ok) router.refresh();
    });
  };

  const handleToggle = (item: HonorItem) => {
    startTransition(async () => {
      const res = await togglePublishedAction("honors", item.id, !item.published);
      if (!res.ok) setFeedback(res);
      else router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between border-b-2 border-[var(--color-border)] pb-4">
        <h1 className="text-2xl font-extrabold text-[var(--color-heading)]">
          Honors ({items.length})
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
            {editing === "new" ? "New Honor" : "Edit Honor"}
          </h2>
          {editing !== "new" && <input type="hidden" name="id" value={editing.id} />}

          <LocalizedField
            name="title"
            label="Title"
            defaultValue={editing === "new" ? null : editing.title}
          />
          <LocalizedField
            name="note"
            label="Short Note"
            defaultValue={editing === "new" ? null : editing.note}
            multiline
            rows={2}
            required={false}
          />

          <ThumbnailField
            currentImageUrl={editing === "new" ? null : editing.imageUrl}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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
                Link URL
              </label>
              <input
                name="url"
                type="text"
                placeholder="https://... or /research"
                defaultValue={editing === "new" ? "" : editing.url ?? ""}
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

          <label className="inline-flex items-center gap-2 text-sm font-medium text-[var(--color-heading)]">
            <input
              type="checkbox"
              name="published"
              defaultChecked={editing === "new" ? true : editing.published}
            />
            <span>Published</span>
          </label>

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
          No honors yet. Click &quot;+ Add New&quot; to create one.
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
                    #{item.displayOrder} · {item.year}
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
