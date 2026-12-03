"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { NewsItem } from "@/lib/content/types";
import {
  deleteNewsAction,
  saveNewsAction,
  togglePublishedAction,
  type CrudActionResult,
} from "@/app/admin/(protected)/crud-actions";
import { LocalizedField } from "./LocalizedField";
import { ThumbnailField } from "./ThumbnailField";

interface NewsManagerProps {
  items: NewsItem[];
}

export function NewsManager({ items }: NewsManagerProps) {
  const router = useRouter();
  const [editing, setEditing] = useState<NewsItem | "new" | null>(null);
  const [feedback, setFeedback] = useState<CrudActionResult | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (formData: FormData) => {
    startTransition(async () => {
      const res = await saveNewsAction(formData);
      setFeedback(res);
      if (res.ok) {
        setEditing(null);
        router.refresh();
      }
    });
  };

  const handleDelete = (id: string) => {
    if (!window.confirm("Delete this news item?")) return;
    startTransition(async () => {
      const res = await deleteNewsAction(id);
      setFeedback(res);
      if (res.ok) router.refresh();
    });
  };

  const handleToggle = (item: NewsItem) => {
    startTransition(async () => {
      const res = await togglePublishedAction("news", item.id, !item.published);
      if (!res.ok) setFeedback(res);
      else router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between border-b-2 border-[var(--color-border)] pb-4">
        <h1 className="text-2xl font-extrabold text-[var(--color-heading)]">
          News ({items.length})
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
            {editing === "new" ? "New Milestone" : "Edit News"}
          </h2>
          {editing !== "new" && <input type="hidden" name="id" value={editing.id} />}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-heading)]">
                Date (YYYY-MM) *
              </label>
              <input
                name="date"
                type="text"
                required
                placeholder="2026-12"
                defaultValue={editing === "new" ? "2026-12" : editing.date}
                className="mt-1.5 block w-full border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-heading)]">
                Category
              </label>
              <input
                name="category"
                type="text"
                list="news-category-suggestions"
                placeholder="LinkedIn, Press, Conference..."
                defaultValue={
                  editing === "new" ? "LinkedIn" : (editing.category ?? "Update")
                }
                className="mt-1.5 block w-full border border-slate-300 px-3 py-2 text-sm"
              />
              <datalist id="news-category-suggestions">
                <option value="LinkedIn" />
                <option value="Press" />
                <option value="Conference" />
                <option value="Publication" />
                <option value="Award" />
                <option value="Milestone" />
              </datalist>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-heading)]">
                Link URL
              </label>
              <input
                name="url"
                type="text"
                placeholder="https://..."
                defaultValue={editing === "new" ? "" : editing.url ?? ""}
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
            label="Summary"
            defaultValue={editing === "new" ? null : editing.summary}
            multiline
            rows={3}
          />

          <ThumbnailField
            currentImageUrl={editing === "new" ? null : editing.imageUrl}
          />

          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-[var(--color-heading)]">
              <input
                type="checkbox"
                name="featured"
                defaultChecked={editing === "new" ? false : Boolean(editing.featured)}
              />
              <span>Featured at top of News page</span>
            </label>

            <label className="inline-flex items-center gap-2 text-sm font-medium text-[var(--color-heading)]">
              <input
                type="checkbox"
                name="published"
                defaultChecked={editing === "new" ? true : editing.published}
              />
              <span>Published</span>
            </label>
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
          No news items yet.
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
                    {item.date}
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
