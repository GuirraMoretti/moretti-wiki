"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  GripVertical,
  Newspaper,
  Plus,
} from "lucide-react";
import {
  ENTRY_TYPES,
  type EntryType,
  type LocalizedString,
  type UnifiedEntry,
} from "@/lib/content/types";
import { toPublicAssetUrl } from "@/lib/supabase/assets";
import {
  deleteEntryAction,
  reorderEntriesAction,
  saveEntryAction,
  toggleEntryNewsAction,
  toggleEntryPublishedAction,
} from "@/app/admin/(protected)/entry-actions";
import { LocalizedField } from "./LocalizedField";
import { ThumbnailField } from "./ThumbnailField";
import { GalleryField } from "./GalleryField";
import { RelatedLinksField } from "./RelatedLinksField";
import { EntryLivePreview } from "./EntryLivePreview";
import { buildPreviewEntry } from "@/lib/admin/preview-entry";

const TYPE_LABELS: Record<EntryType, string> = {
  milestone: "Milestone",
  post: "Post",
  research: "Research",
  project: "Project",
  note: "Blog",
  honor: "Honor",
  certification: "Certification",
};

const REORDERABLE_TYPES: ReadonlySet<EntryType> = new Set([
  "honor",
  "project",
  "research",
]);

function currentYearMonth(): string {
  const now = new Date();
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
}

function getLocalizedCategory(entry: UnifiedEntry | null): LocalizedString | undefined {
  if (!entry) return undefined;
  const cat = entry.metadata.category;
  if (!cat) return undefined;
  return typeof cat === "string" ? { en: cat } : cat;
}

function getStringCategory(entry: UnifiedEntry | null): string {
  if (!entry) return "";
  const cat = entry.metadata.category;
  if (!cat) return "";
  return typeof cat === "string" ? cat : cat.en;
}

interface FeedManagerProps {
  initialItems: UnifiedEntry[];
  initialFilter?: EntryType | "all";
}

export function FeedManager({
  initialItems,
  initialFilter = "all",
}: FeedManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const [items, setItems] = useState<UnifiedEntry[]>(initialItems);
  const [filter, setFilter] = useState<EntryType | "all">(initialFilter);
  const [editing, setEditing] = useState<UnifiedEntry | "new" | null>(null);
  const [selectedType, setSelectedType] = useState<EntryType>(
    initialFilter === "all" ? "milestone" : initialFilter
  );
  const [newsCategory, setNewsCategory] = useState<string>("");
  const [previewOpen, setPreviewOpen] = useState<boolean>(true);
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);
  const [previewGalleryUrls, setPreviewGalleryUrls] = useState<string[]>([]);
  const [previewEntry, setPreviewEntry] = useState<UnifiedEntry | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Keep local list synchronized whenever Next.js router.refresh() delivers updated entries
  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  const syncPreview = useCallback(
    (overrideImageUrl?: string | null, overrideGalleryUrls?: string[]) => {
      if (!formRef.current) return;
      const resolvedImg =
        overrideImageUrl !== undefined ? overrideImageUrl : previewImageUrl;
      const resolvedGallery =
        overrideGalleryUrls !== undefined
          ? overrideGalleryUrls
          : previewGalleryUrls;
      const fd = new FormData(formRef.current);
      setPreviewEntry(buildPreviewEntry(fd, resolvedImg, resolvedGallery));
    },
    [previewImageUrl, previewGalleryUrls]
  );

  useEffect(() => {
    if (!editing) {
      setPreviewEntry(null);
      return;
    }
    const raf = window.requestAnimationFrame(() => {
      syncPreview();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [
    editing,
    selectedType,
    newsCategory,
    previewImageUrl,
    previewGalleryUrls,
    syncPreview,
  ]);

  const handlePreviewImageChange = useCallback(
    (nextUrl: string | null) => {
      setPreviewImageUrl(nextUrl);
      syncPreview(nextUrl);
    },
    [syncPreview]
  );

  const handlePreviewGalleryChange = useCallback(
    (nextUrls: string[]) => {
      setPreviewGalleryUrls(nextUrls);
      syncPreview(undefined, nextUrls);
    },
    [syncPreview]
  );

  const visibleItems =
    filter === "all"
      ? [...items].sort((a, b) => b.date.localeCompare(a.date))
      : items
          .filter((item) => item.type === filter)
          .sort((a, b) =>
            REORDERABLE_TYPES.has(filter)
              ? a.displayOrder - b.displayOrder
              : b.date.localeCompare(a.date)
          );

  const canReorder = filter !== "all" && REORDERABLE_TYPES.has(filter);

  const countByType = (t: EntryType) =>
    items.filter((item) => item.type === t).length;

  const openNewComposer = () => {
    const nextType = filter === "all" ? "milestone" : filter;
    setSelectedType(nextType);
    setNewsCategory(nextType === "post" ? "LinkedIn" : "Milestone");
    setPreviewImageUrl(null);
    setPreviewGalleryUrls([]);
    setEditing("new");
    setFeedback(null);
  };

  const openEditComposer = (entry: UnifiedEntry) => {
    setSelectedType(entry.type);
    setNewsCategory(
      getStringCategory(entry) ||
        (entry.type === "post" ? "LinkedIn" : "Milestone")
    );
    setPreviewImageUrl(toPublicAssetUrl(entry.imageUrl));
    setPreviewGalleryUrls(
      (entry.metadata.galleryImages ?? [])
        .map((u) => toPublicAssetUrl(u))
        .filter((u): u is string => Boolean(u))
    );
    setEditing(entry);
    setFeedback(null);
  };

  const handleSelectEntryType = (nextType: EntryType) => {
    setSelectedType(nextType);
    if (nextType === "post" && (!newsCategory || newsCategory === "Milestone")) {
      setNewsCategory("LinkedIn");
    } else if (
      nextType === "milestone" &&
      (!newsCategory || newsCategory === "LinkedIn")
    ) {
      setNewsCategory("Milestone");
    }
  };

  const handleSave = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setFeedback(null);

    startTransition(async () => {
      const result = await saveEntryAction(formData);
      if (result.ok) {
        setFeedback({ type: "success", text: result.message });
        setEditing(null);
        router.refresh();
      } else {
        setFeedback({ type: "error", text: result.error });
      }
    });
  };

  const handleTogglePublished = (entry: UnifiedEntry) => {
    setFeedback(null);
    startTransition(async () => {
      const result = await toggleEntryPublishedAction(
        entry.id,
        !entry.published
      );
      if (result.ok) {
        setItems((prev) =>
          prev.map((item) =>
            item.id === entry.id
              ? { ...item, published: !entry.published }
              : item
          )
        );
        setFeedback({ type: "success", text: result.message });
        router.refresh();
      } else {
        setFeedback({ type: "error", text: result.error });
      }
    });
  };

  const handleToggleNews = (entry: UnifiedEntry) => {
    setFeedback(null);
    startTransition(async () => {
      const result = await toggleEntryNewsAction(entry.id, !entry.showInNews);
      if (result.ok) {
        setItems((prev) =>
          prev.map((item) =>
            item.id === entry.id
              ? { ...item, showInNews: !entry.showInNews }
              : item
          )
        );
        setFeedback({ type: "success", text: result.message });
        router.refresh();
      } else {
        setFeedback({ type: "error", text: result.error });
      }
    });
  };

  const handleDelete = (entry: UnifiedEntry) => {
    if (!window.confirm(`Delete "${entry.title.en}"?`)) return;
    setFeedback(null);
    startTransition(async () => {
      const result = await deleteEntryAction(entry.id);
      if (result.ok) {
        setItems((prev) => prev.filter((item) => item.id !== entry.id));
        setFeedback({ type: "success", text: result.message });
        router.refresh();
      } else {
        setFeedback({ type: "error", text: result.error });
      }
    });
  };

  const commitReorder = (reorderedVisible: UnifiedEntry[]) => {
    const orderMap = new Map(
      reorderedVisible.map((item, idx) => [item.id, idx + 1])
    );
    setItems((prev) =>
      prev.map((item) =>
        orderMap.has(item.id)
          ? { ...item, displayOrder: orderMap.get(item.id)! }
          : item
      )
    );
    setFeedback(null);
    startTransition(async () => {
      const result = await reorderEntriesAction(
        reorderedVisible.map((item) => item.id)
      );
      if (result.ok) {
        setFeedback({ type: "success", text: result.message });
        router.refresh();
      } else {
        setFeedback({ type: "error", text: result.error });
      }
    });
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= visibleItems.length) return;
    const next = [...visibleItems];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    commitReorder(next);
  };

  const handleDropOnRow = (targetId: string) => {
    if (!draggingId || draggingId === targetId) {
      setDraggingId(null);
      return;
    }
    const fromIdx = visibleItems.findIndex((i) => i.id === draggingId);
    const toIdx = visibleItems.findIndex((i) => i.id === targetId);
    setDraggingId(null);
    if (fromIdx === -1 || toIdx === -1) return;
    const next = [...visibleItems];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    commitReorder(next);
  };

  const editingEntry = editing && editing !== "new" ? editing : null;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[var(--color-border)] pb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--color-heading)]">
            Unified Feed
          </h1>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            Publish once — entries appear in their dedicated section and
            optionally in Recent News.
          </p>
        </div>

        <button
          type="button"
          onClick={openNewComposer}
          className="inline-flex items-center gap-1.5 bg-[var(--color-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--color-primary-hover)]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Entry</span>
        </button>
      </header>

      {/* Type filter tabs */}
      <div
        role="tablist"
        aria-label="Filter entries by type"
        className="flex flex-wrap gap-1 border-b border-[var(--color-border)]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={filter === "all"}
          onClick={() => setFilter("all")}
          className={`px-3 py-2 text-xs font-semibold transition-colors ${
            filter === "all"
              ? "border-b-2 border-[var(--color-primary)] text-[var(--color-primary)]"
              : "text-[var(--color-muted)] hover:text-[var(--color-heading)]"
          }`}
        >
          All ({items.length})
        </button>
        {ENTRY_TYPES.map((type) => (
          <button
            key={type}
            type="button"
            role="tab"
            aria-selected={filter === type}
            onClick={() => setFilter(type)}
            className={`px-3 py-2 text-xs font-semibold transition-colors ${
              filter === type
                ? "border-b-2 border-[var(--color-primary)] text-[var(--color-primary)]"
                : "text-[var(--color-muted)] hover:text-[var(--color-heading)]"
            }`}
          >
            {TYPE_LABELS[type]} ({countByType(type)})
          </button>
        ))}
      </div>

      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`border px-4 py-3 text-sm ${
            feedback.type === "success"
              ? "border-[var(--color-primary)] bg-[var(--color-primary-tint)] text-[var(--color-primary)]"
              : "border-red-300 bg-red-50 text-red-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Unified Composer */}
      {editing && (
        <form
          ref={formRef}
          key={editingEntry?.id ?? "new"}
          onSubmit={handleSave}
          onInput={() => syncPreview()}
          onChange={() => syncPreview()}
          className="space-y-5 border border-[var(--color-border)] bg-white p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[var(--color-heading)]">
              {editingEntry
                ? `Edit ${TYPE_LABELS[selectedType]}`
                : `New ${TYPE_LABELS[selectedType]}`}
            </h2>

            <button
              type="button"
              onClick={() => setPreviewOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 border border-[var(--color-border)] bg-white px-3 py-1 text-xs font-semibold text-[var(--color-heading)] transition-colors hover:bg-[var(--color-surface)]"
            >
              {previewOpen ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Hide Preview</span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Show Preview</span>
                </>
              )}
            </button>
          </div>

          {editingEntry && (
            <input type="hidden" name="id" value={editingEntry.id} />
          )}
          <input type="hidden" name="type" value={selectedType} />

          {/* Entry type segmented selector */}
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
              Entry Type
            </span>
            <div className="flex flex-wrap gap-1.5">
              {ENTRY_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  aria-pressed={selectedType === type}
                  onClick={() => handleSelectEntryType(type)}
                  className={`border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    selectedType === type
                      ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                      : "border-[var(--color-border)] bg-white text-[var(--color-text)] hover:border-slate-400"
                  }`}
                >
                  {TYPE_LABELS[type]}
                </button>
              ))}
            </div>
          </div>

          <LocalizedField
            name="title"
            label={selectedType === "certification" ? "Certification Name" : "Title"}
            defaultValue={editingEntry?.title}
            required
          />

          <LocalizedField
            name="summary"
            label={
              selectedType === "honor"
                ? "Short Note"
                : selectedType === "note"
                  ? "Excerpt"
                  : "Summary"
            }
            defaultValue={editingEntry?.summary}
            multiline
            rows={3}
            required={false}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="block space-y-1 text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
              <span>Date (YYYY-MM)</span>
              <input
                type="text"
                name="date"
                defaultValue={editingEntry?.date ?? currentYearMonth()}
                placeholder="2026-12"
                className="w-full border border-[var(--color-border)] bg-white px-3 py-2 font-mono text-sm font-normal text-[var(--color-heading)]"
              />
            </label>

            {(selectedType === "research" ||
              selectedType === "honor" ||
              selectedType === "certification") && (
              <label className="block space-y-1 text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                <span>Display Year</span>
                <input
                  type="text"
                  name="year"
                  defaultValue={
                    editingEntry?.year ?? String(new Date().getUTCFullYear())
                  }
                  placeholder="2026"
                  className="w-full border border-[var(--color-border)] bg-white px-3 py-2 font-mono text-sm font-normal text-[var(--color-heading)]"
                />
              </label>
            )}

            <label className="block space-y-1 text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)] sm:col-span-2">
              <span>
                {selectedType === "research"
                  ? "DOI or Paper URL"
                  : "Link URL (Optional)"}
              </span>
              <input
                type="text"
                name="url"
                defaultValue={editingEntry?.url ?? ""}
                placeholder="https://..."
                className="w-full border border-[var(--color-border)] bg-white px-3 py-2 text-sm font-normal text-[var(--color-heading)]"
              />
            </label>
          </div>

          {/* Type-specific fields */}
          {(selectedType === "milestone" || selectedType === "post") && (
            <label className="block space-y-1 text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
              <span>Category</span>
              <input
                type="text"
                name="meta_category"
                value={newsCategory}
                onChange={(e) => setNewsCategory(e.target.value)}
                placeholder="Press, Career, LinkedIn, Community..."
                className="w-full border border-[var(--color-border)] bg-white px-3 py-2 text-sm font-normal text-[var(--color-heading)]"
              />
            </label>
          )}

          {selectedType === "research" && (
            <div className="space-y-4 border-t border-[var(--color-border)] pt-4">
              <label className="block space-y-1 text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                <span>Venue / Conference / Journal</span>
                <input
                  type="text"
                  name="meta_venue"
                  defaultValue={editingEntry?.metadata.venue ?? ""}
                  placeholder="SBC IHC · Extended Abstracts"
                  className="w-full border border-[var(--color-border)] bg-white px-3 py-2 text-sm font-normal text-[var(--color-heading)]"
                />
              </label>
              <LocalizedField
                name="meta_link_label"
                label="Link Label (Optional)"
                defaultValue={editingEntry?.metadata.linkLabel}
                required={false}
              />
              <LocalizedField
                name="meta_badge"
                label="Badge (Optional, e.g. Best Paper)"
                defaultValue={editingEntry?.metadata.badge}
                required={false}
              />
            </div>
          )}

          {selectedType === "project" && (
            <div className="space-y-4 border-t border-[var(--color-border)] pt-4">
              <LocalizedField
                name="meta_project_category"
                label="Project Category"
                defaultValue={getLocalizedCategory(editingEntry)}
                required={false}
              />
              <label className="block space-y-1 text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                <span>Tech Stack (comma-separated)</span>
                <input
                  type="text"
                  name="meta_tech_stack"
                  defaultValue={
                    editingEntry?.metadata.techStack?.join(", ") ?? ""
                  }
                  placeholder="Next.js, TypeScript, Supabase, Python"
                  className="w-full border border-[var(--color-border)] bg-white px-3 py-2 text-sm font-normal text-[var(--color-heading)]"
                />
              </label>
            </div>
          )}

          {selectedType === "note" && (
            <div className="space-y-4 border-t border-[var(--color-border)] pt-4">
              <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-[var(--color-heading)]">
                <input
                  type="checkbox"
                  name="ai_assisted"
                  defaultChecked={editingEntry?.metadata.aiAssisted ?? false}
                />
                <span>Written with AI assistance</span>
              </label>
              <label className="block space-y-1 text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                <span>URL Slug (auto-generated if blank)</span>
                <input
                  type="text"
                  name="slug"
                  defaultValue={editingEntry?.slug ?? ""}
                  placeholder="my-blog-post-slug"
                  className="w-full border border-[var(--color-border)] bg-white px-3 py-2 font-mono text-sm font-normal text-[var(--color-heading)]"
                />
              </label>
              <LocalizedField
                name="meta_topic"
                label="Topic"
                defaultValue={editingEntry?.metadata.topic}
                required={false}
              />
              <div className="space-y-1.5">
                <LocalizedField
                  name="meta_body"
                  label="Full Article Body (Markdown)"
                  defaultValue={editingEntry?.metadata.body}
                  multiline
                  rows={14}
                  required={false}
                />
                <p className="font-mono text-[11px] text-[var(--color-muted)]">
                  Markdown: <code>## Heading</code> · <code>**bold**</code> ·{" "}
                  <code>`code`</code> · <code>```ts ... ```</code> ·{" "}
                  <code>&gt; pullquote</code> ·{" "}
                  <code>![caption](/api/assets/...)</code>
                </p>
              </div>
            </div>
          )}

          {selectedType === "certification" && (
            <div className="border-t border-[var(--color-border)] pt-4">
              <label className="block space-y-1 text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                <span>Issuer</span>
                <input
                  type="text"
                  name="meta_issuer"
                  defaultValue={editingEntry?.metadata.issuer ?? ""}
                  placeholder="Coursera, AWS, Google..."
                  className="w-full border border-[var(--color-border)] bg-white px-3 py-2 text-sm font-normal text-[var(--color-heading)]"
                />
              </label>
            </div>
          )}

          <ThumbnailField
            currentImageUrl={editingEntry?.imageUrl}
            framingMode="frame"
            initialFrame={editingEntry?.metadata.thumbnailFrame}
            onPreviewChange={handlePreviewImageChange}
            onFrameChange={() => {
              window.requestAnimationFrame(() => syncPreview());
            }}
          />

          <GalleryField
            initialUrls={editingEntry?.metadata.galleryImages}
            onPreviewChange={handlePreviewGalleryChange}
          />

          <RelatedLinksField
            initialLinks={editingEntry?.metadata.relatedLinks}
            onLinksChange={() => {
              window.requestAnimationFrame(() => syncPreview());
            }}
          />

          {/* Visibility toggles */}
          <div className="flex flex-wrap items-center gap-6 border-t border-[var(--color-border)] pt-4 text-sm text-[var(--color-heading)]">
            <label className="inline-flex items-center gap-2 font-medium">
              <input
                type="checkbox"
                name="show_in_news"
                defaultChecked={editingEntry ? editingEntry.showInNews : true}
              />
              <span>Show in Recent News</span>
            </label>

            {(selectedType === "milestone" ||
              selectedType === "post" ||
              selectedType === "project" ||
              selectedType === "note") && (
              <label className="inline-flex items-center gap-2 font-medium">
                <input
                  type="checkbox"
                  name="featured"
                  defaultChecked={editingEntry?.featured ?? false}
                />
                <span>Featured</span>
              </label>
            )}

            <label className="inline-flex items-center gap-2 font-medium">
              <input
                type="checkbox"
                name="published"
                defaultChecked={editingEntry ? editingEntry.published : true}
              />
              <span>Published</span>
            </label>
          </div>

          {previewOpen && previewEntry && (
            <div className="border-t border-[var(--color-border)] pt-5">
              <EntryLivePreview entry={previewEntry} />
            </div>
          )}

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={isPending}
              className="bg-[var(--color-primary)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--color-primary-hover)] disabled:opacity-50"
            >
              {isPending ? "Saving…" : "Save Entry"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="border border-[var(--color-border)] bg-white px-4 py-2 text-xs font-semibold text-[var(--color-heading)] hover:bg-[var(--color-surface)]"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Feed list */}
      <div className="divide-y divide-[var(--color-border)] border border-[var(--color-border)] bg-white">
        {visibleItems.length === 0 ? (
          <p className="p-8 text-center text-sm text-[var(--color-muted)]">
            No entries found in this view yet. Click &ldquo;Add Entry&rdquo; to
            create one.
          </p>
        ) : (
          visibleItems.map((entry, idx) => {
            const thumb = toPublicAssetUrl(entry.imageUrl);
            return (
              <div
                key={entry.id}
                draggable={canReorder}
                onDragStart={() => canReorder && setDraggingId(entry.id)}
                onDragOver={(e) => canReorder && e.preventDefault()}
                onDrop={() => canReorder && handleDropOnRow(entry.id)}
                className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  {canReorder && (
                    <div className="flex shrink-0 flex-col items-center gap-1 pt-0.5 text-[var(--color-muted)]">
                      <GripVertical
                        className="h-4 w-4 cursor-grab"
                        aria-hidden="true"
                      />
                      <button
                        type="button"
                        aria-label="Move up"
                        disabled={idx === 0 || isPending}
                        onClick={() => handleMove(idx, -1)}
                        className="hover:text-[var(--color-heading)] disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Move down"
                        disabled={idx === visibleItems.length - 1 || isPending}
                        onClick={() => handleMove(idx, 1)}
                        className="hover:text-[var(--color-heading)] disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}

                  {thumb && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={thumb}
                      alt=""
                      className="h-14 w-16 shrink-0 border border-[var(--color-border)] object-cover"
                    />
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="border border-[var(--color-border)] bg-[var(--color-surface)] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--color-heading)]">
                        {TYPE_LABELS[entry.type]}
                      </span>
                      {entry.showInNews && (
                        <span className="bg-[var(--color-primary-tint)] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--color-primary)]">
                          In News
                        </span>
                      )}
                      {entry.featured && (
                        <span className="bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                          Featured
                        </span>
                      )}
                      {!entry.published && (
                        <span className="bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-700">
                          Draft
                        </span>
                      )}
                      <span className="font-mono text-xs text-[var(--color-muted)]">
                        {entry.year && entry.type !== "milestone" && entry.type !== "post" && entry.type !== "note"
                          ? entry.year
                          : entry.date}
                      </span>
                    </div>

                    <p className="mt-1 truncate text-sm font-bold text-[var(--color-heading)]">
                      {entry.title.en}
                    </p>
                    {entry.summary.en && (
                      <p className="mt-0.5 line-clamp-1 text-xs text-[var(--color-muted)]">
                        {entry.summary.en}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleToggleNews(entry)}
                    title={
                      entry.showInNews
                        ? "Hide from Recent News"
                        : "Show in Recent News"
                    }
                    className={`inline-flex items-center gap-1 border px-2.5 py-1 text-xs font-medium transition-colors ${
                      entry.showInNews
                        ? "border-[var(--color-primary)] bg-[var(--color-primary-tint)] text-[var(--color-primary)]"
                        : "border-[var(--color-border)] bg-white text-[var(--color-muted)] hover:text-[var(--color-heading)]"
                    }`}
                  >
                    <Newspaper className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{entry.showInNews ? "In News" : "News Off"}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleTogglePublished(entry)}
                    className="border border-[var(--color-border)] bg-white px-2.5 py-1 text-xs font-medium text-[var(--color-heading)] hover:bg-[var(--color-surface)]"
                  >
                    {entry.published ? "Unpublish" : "Publish"}
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditComposer(entry)}
                    className="border border-[var(--color-border)] bg-white px-2.5 py-1 text-xs font-medium text-[var(--color-heading)] hover:bg-[var(--color-surface)]"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleDelete(entry)}
                    className="border border-red-200 bg-white px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
