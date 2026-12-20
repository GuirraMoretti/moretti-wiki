"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent,
  type DragEvent,
} from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Bold,
  Code,
  FileCode2,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  Loader2,
  Quote,
  Settings2,
  Trash2,
  X,
} from "lucide-react";
import type { UnifiedEntry } from "@/lib/content/types";
import {
  deleteBlogPostAction,
  saveBlogPostAction,
  uploadBlogInlineImageAction,
} from "@/app/admin/(protected)/blog-actions";
import {
  applyMarkdownAction,
  clearLocalDraft,
  countWords,
  currentUtcYearMonth,
  readLocalDraft,
  writeLocalDraft,
  type BlogDraftSnapshot,
  type BlogSaveIntent,
  type MarkdownToolbarAction,
} from "@/lib/admin/blog-studio";
import {
  estimateReadingTimeMinutes,
  formatBlogDate,
  safeBlogImageSrc,
} from "@/lib/blog/reading-time";
import { EditorialMarkdown } from "@/components/blog/EditorialMarkdown";
import { ThumbnailField } from "@/components/admin/ThumbnailField";
import { getDictionary } from "@/lib/i18n/dictionaries";

interface BlogStudioEditorProps {
  initialPost: UnifiedEntry | null;
}

type EditorViewMode = "write" | "split" | "preview";

export function BlogStudioEditor({ initialPost }: BlogStudioEditorProps) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const inlineImageInputRef = useRef<HTMLInputElement>(null);

  const [postId, setPostId] = useState<string | null>(initialPost?.id ?? null);
  const [title, setTitle] = useState(initialPost?.title.en ?? "");
  const [excerpt, setExcerpt] = useState(initialPost?.summary.en ?? "");
  const [topic, setTopic] = useState(initialPost?.metadata.topic?.en ?? "");
  const [body, setBody] = useState(initialPost?.metadata.body?.en ?? "");
  const [slug, setSlug] = useState(initialPost?.slug ?? "");
  const [date, setDate] = useState(initialPost?.date ?? currentUtcYearMonth());
  const [featured, setFeatured] = useState(initialPost?.featured ?? false);
  const [showInNews, setShowInNews] = useState(
    initialPost?.showInNews ?? false
  );
  const [aiAssisted, setAiAssisted] = useState(
    initialPost?.metadata.aiAssisted ?? false
  );
  const [published, setPublished] = useState(initialPost?.published ?? false);
  const [coverImageUrl, setCoverImageUrl] = useState<string | null>(
    initialPost?.imageUrl ?? null
  );
  const [coverPreviewUrl, setCoverPreviewUrl] = useState<string | null>(
    initialPost?.imageUrl ?? null
  );
  const hasHydratedCoverRef = useRef(false);
  const [trackedGalleryUrls, setTrackedGalleryUrls] = useState<string[]>(
    initialPost?.metadata.galleryImages ?? []
  );

  // Desktop defaults to Split, mobile collapses cleanly via responsive classes + write/preview toggle.
  const [desktopMode, setDesktopMode] = useState<EditorViewMode>("split");
  const [mobileMode, setMobileMode] = useState<"write" | "preview">("write");
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingInline, setUploadingInline] = useState(false);
  const [lastSavedLabel, setLastSavedLabel] = useState<string | null>(
    initialPost ? (initialPost.published ? "Published" : "Draft saved") : null
  );
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [recoveryBackup, setRecoveryBackup] =
    useState<BlogDraftSnapshot | null>(null);

  const words = useMemo(() => countWords(body), [body]);
  const readMins = useMemo(
    () => estimateReadingTimeMinutes(body || excerpt),
    [body, excerpt]
  );

  // Check for newer unsaved local backup on mount.
  useEffect(() => {
    const local = readLocalDraft(initialPost?.id ?? null);
    if (!local) return;
    const differs =
      local.title !== (initialPost?.title.en ?? "") ||
      local.excerpt !== (initialPost?.summary.en ?? "") ||
      local.body !== (initialPost?.metadata.body?.en ?? "") ||
      local.topic !== (initialPost?.metadata.topic?.en ?? "");
    if (differs) {
      setRecoveryBackup(local);
    } else {
      clearLocalDraft(initialPost?.id ?? null);
    }
  }, [initialPost]);

  // Debounced automatic localStorage backup whenever dirty.
  useEffect(() => {
    if (!dirty) return;
    const timer = window.setTimeout(() => {
      writeLocalDraft(postId, {
        title,
        excerpt,
        topic,
        body,
        slug,
        date,
        featured,
        showInNews,
        aiAssisted,
        savedAt: Date.now(),
      });
    }, 600);
    return () => window.clearTimeout(timer);
  }, [
    dirty,
    postId,
    title,
    excerpt,
    topic,
    body,
    slug,
    date,
    featured,
    showInNews,
    aiAssisted,
  ]);

  // Warn before closing tab with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [dirty]);

  const markDirty = () => {
    setDirty(true);
    setStatusMessage(null);
  };

  const handleSave = useCallback(
    async (intent: BlogSaveIntent) => {
      if (saving) return;
      setSaving(true);
      setErrorMessage(null);
      setStatusMessage(null);

      try {
        const fd = formRef.current
          ? new FormData(formRef.current)
          : new FormData();
        if (postId) {
          fd.set("id", postId);
        } else {
          fd.delete("id");
        }
        fd.set("intent", intent);
        fd.set("title", title);
        fd.set("excerpt", excerpt);
        fd.set("topic", topic);
        fd.set("body", body);
        fd.set("slug", slug);
        fd.set("date", date);
        if (featured) fd.set("featured", "on");
        else fd.delete("featured");
        if (showInNews) fd.set("show_in_news", "on");
        else fd.delete("show_in_news");
        if (aiAssisted) fd.set("ai_assisted", "on");
        else fd.delete("ai_assisted");

        fd.delete("gallery_url");
        for (const url of trackedGalleryUrls) {
          fd.append("gallery_url", url);
        }

        const result = await saveBlogPostAction(fd);
        if (!result.ok) {
          setErrorMessage(result.error);
          return;
        }

        const wasNew = !postId;
        clearLocalDraft(postId);
        clearLocalDraft(result.id);
        setRecoveryBackup(null);
        setPostId(result.id);
        setSlug(result.slug);
        setPublished(result.published);
        setCoverImageUrl(result.imageUrl);
        if (!title.trim()) {
          setTitle("Untitled Draft");
        }
        setDirty(false);

        const timeLabel = new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });
        setLastSavedLabel(
          `${result.published ? "Published" : "Draft saved"} · ${timeLabel}`
        );
        setStatusMessage(result.message);

        if (wasNew) {
          router.replace(`/admin/blog/${result.id}`);
        } else {
          router.refresh();
        }
      } catch {
        setErrorMessage(
          "Could not reach the server. Your edits remain safely backed up locally on this device."
        );
      } finally {
        setSaving(false);
      }
    },
    [
      saving,
      postId,
      title,
      excerpt,
      topic,
      body,
      slug,
      date,
      featured,
      showInNews,
      aiAssisted,
      trackedGalleryUrls,
      router,
    ]
  );

  const runToolbarAction = useCallback(
    (action: MarkdownToolbarAction, payload?: { alt?: string; url?: string }) => {
      const ta = textareaRef.current;
      const start = ta?.selectionStart ?? body.length;
      const end = ta?.selectionEnd ?? body.length;
      const result = applyMarkdownAction(body, start, end, action, payload);
      setBody(result.nextText);
      markDirty();

      window.requestAnimationFrame(() => {
        if (!ta) return;
        ta.focus();
        ta.setSelectionRange(
          result.nextSelectionStart,
          result.nextSelectionEnd
        );
      });
    },
    [body]
  );

  // Desktop keyboard shortcuts (Cmd/Ctrl+S, B, I, K).
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey)) return;
      const key = event.key.toLowerCase();

      if (key === "s") {
        event.preventDefault();
        void handleSave(published ? "publish" : "draft");
        return;
      }

      if (document.activeElement !== textareaRef.current) return;
      if (key === "b") {
        event.preventDefault();
        runToolbarAction("bold");
      } else if (key === "i") {
        event.preventDefault();
        runToolbarAction("italic");
      } else if (key === "k") {
        event.preventDefault();
        runToolbarAction("link");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleSave, published, runToolbarAction]);

  const handleUploadInlineFile = async (file: File) => {
    setUploadingInline(true);
    setErrorMessage(null);
    try {
      const fd = new FormData();
      fd.set("file", file);
      const res = await uploadBlogInlineImageAction(fd);
      if (!res.ok) {
        setErrorMessage(res.error);
        return;
      }

      const defaultAlt = file.name
        .replace(/\.[^.]+$/, "")
        .replace(/[-_]+/g, " ")
        .trim();

      setTrackedGalleryUrls((prev) =>
        prev.includes(res.storageUrl) ? prev : [...prev, res.storageUrl]
      );
      runToolbarAction("image", {
        alt: defaultAlt || "Article illustration",
        url: res.publicUrl,
      });
      setStatusMessage("Image uploaded and inserted at cursor.");
    } catch {
      setErrorMessage("Image upload failed. Please try again.");
    } finally {
      setUploadingInline(false);
      if (inlineImageInputRef.current) {
        inlineImageInputRef.current.value = "";
      }
    }
  };

  const handleTextareaPaste = (event: ClipboardEvent<HTMLTextAreaElement>) => {
    const items = event.clipboardData?.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.kind === "file" && item.type.startsWith("image/")) {
        const file = item.getAsFile();
        if (file) {
          event.preventDefault();
          void handleUploadInlineFile(file);
          return;
        }
      }
    }
  };

  const handleTextareaDrop = (event: DragEvent<HTMLTextAreaElement>) => {
    const file = event.dataTransfer?.files?.[0];
    if (file && file.type.startsWith("image/")) {
      event.preventDefault();
      void handleUploadInlineFile(file);
    }
  };

  const handleRestoreLocalBackup = () => {
    if (!recoveryBackup) return;
    setTitle(recoveryBackup.title);
    setExcerpt(recoveryBackup.excerpt);
    setTopic(recoveryBackup.topic);
    setBody(recoveryBackup.body);
    setSlug(recoveryBackup.slug);
    setDate(recoveryBackup.date);
    setFeatured(recoveryBackup.featured);
    setShowInNews(recoveryBackup.showInNews);
    setAiAssisted(Boolean(recoveryBackup.aiAssisted));
    setRecoveryBackup(null);
    setDirty(true);
    setStatusMessage("Restored unsaved local draft.");
  };

  const handleDismissLocalBackup = () => {
    clearLocalDraft(postId);
    setRecoveryBackup(null);
  };

  const handleBackToIndex = () => {
    if (
      dirty &&
      typeof window !== "undefined" &&
      !window.confirm(
        "You have unsaved changes (backed up locally). Leave the studio?"
      )
    ) {
      return;
    }
    router.push("/admin/blog");
  };

  const handleDeletePost = async () => {
    if (!postId) return;
    if (
      typeof window !== "undefined" &&
      !window.confirm("Delete this blog post permanently?")
    ) {
      return;
    }
    setSaving(true);
    setErrorMessage(null);
    const res = await deleteBlogPostAction(postId);
    if (!res.ok) {
      setErrorMessage(res.error);
      setSaving(false);
      return;
    }
    clearLocalDraft(postId);
    router.push("/admin/blog");
    router.refresh();
  };

  const previewCoverSrc = safeBlogImageSrc(coverPreviewUrl ?? coverImageUrl);

  const showEditorOnDesktop = desktopMode !== "preview";
  const showPreviewOnDesktop = desktopMode !== "write";
  const showEditorOnMobile = mobileMode === "write";
  const showPreviewOnMobile = mobileMode === "preview";

  const editorVisibilityClass = `${showEditorOnMobile ? "flex" : "hidden"} ${
    showEditorOnDesktop ? "lg:flex" : "lg:hidden"
  }`;
  const previewVisibilityClass = `${showPreviewOnMobile ? "flex" : "hidden"} ${
    showPreviewOnDesktop ? "lg:flex" : "lg:hidden"
  }`;
  const toolbarVisibilityClass = `${showEditorOnMobile ? "flex" : "hidden"} ${
    showEditorOnDesktop ? "lg:flex" : "lg:hidden"
  }`;

  const saveIndicatorText = saving
    ? "Saving..."
    : dirty
      ? "Unsaved (backed up locally)"
      : (lastSavedLabel ?? "Ready");

  const mobileSaveIndicatorText = saving
    ? "Saving..."
    : dirty
      ? "Unsaved"
      : "Saved";

  return (
    <div className="relative flex min-h-screen flex-col bg-[#fafaf8] text-[var(--color-text)]">
      {/* Hidden file picker for one-tap inline image insertion */}
      <input
        ref={inlineImageInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
        className="hidden"
        aria-label="Upload inline blog image"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleUploadInlineFile(file);
        }}
      />

      {/* Sticky Studio Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--color-border)] bg-white/95 backdrop-blur">
        <div className="flex items-center justify-between gap-2 px-3 py-2.5 sm:px-5">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={handleBackToIndex}
              className="inline-flex min-h-[40px] items-center gap-1.5 px-2 text-sm font-semibold text-[var(--color-muted)] transition-colors hover:bg-[var(--color-surface)] hover:text-[var(--color-heading)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Blog</span>
            </button>

            <span
              className={`border px-2 py-0.5 font-mono text-[10.5px] font-semibold uppercase tracking-wider ${
                published
                  ? "border-[var(--color-primary)]/30 bg-[var(--color-primary-tint)] text-[var(--color-primary)]"
                  : "border-amber-300 bg-amber-50 text-amber-800"
              }`}
            >
              {published ? "Published" : "Draft"}
            </span>

            <span className="hidden items-center gap-1.5 font-mono text-xs text-[var(--color-muted)] lg:inline-flex">
              <span
                className={`h-1.5 w-1.5 ${
                  dirty ? "bg-amber-500" : "bg-[var(--color-primary)]"
                }`}
                aria-hidden="true"
              />
              <span>{saveIndicatorText}</span>
            </span>
          </div>

          {/* Desktop View Mode Switcher */}
          <div
            role="tablist"
            aria-label="Editor view mode"
            className="hidden border border-[var(--color-border)] bg-[var(--color-surface)] p-0.5 lg:inline-flex"
          >
            {(
              [
                { id: "write", label: "Write" },
                { id: "split", label: "Split" },
                { id: "preview", label: "Preview" },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                role="tab"
                aria-selected={desktopMode === mode.id}
                onClick={() => setDesktopMode(mode.id)}
                className={`px-3 py-1 text-xs font-semibold transition-colors ${
                  desktopMode === mode.id
                    ? "bg-white text-[var(--color-heading)] shadow-xs"
                    : "text-[var(--color-muted)] hover:text-[var(--color-heading)]"
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>

          {/* Primary Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Post settings"
              className="inline-flex min-h-[40px] items-center gap-1.5 border border-[var(--color-border)] bg-white px-2.5 text-xs font-semibold text-[var(--color-heading)] transition-colors hover:border-slate-400 hover:bg-[var(--color-surface)] sm:px-3"
            >
              <Settings2 className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Settings</span>
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave("draft")}
              className="inline-flex min-h-[40px] items-center border border-[var(--color-border)] bg-white px-2.5 text-xs font-semibold text-[var(--color-heading)] transition-colors hover:border-slate-400 hover:bg-[var(--color-surface)] disabled:opacity-50 sm:px-3.5"
            >
              Save Draft
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave("publish")}
              className="inline-flex min-h-[40px] items-center gap-1.5 bg-[var(--color-primary)] px-3 text-xs font-semibold text-white transition-colors hover:bg-[var(--color-primary-hover)] disabled:opacity-50 sm:px-4"
            >
              {saving && (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              )}
              <span>{published ? "Update" : "Publish"}</span>
            </button>
          </div>
        </div>

        {/* Mobile Subbar: Write | Preview + compact save state */}
        <div className="flex items-center justify-between border-t border-[var(--color-border)] bg-white px-3 py-1.5 lg:hidden">
          <div
            role="tablist"
            aria-label="Mobile editor view mode"
            className="inline-flex border border-[var(--color-border)] bg-[var(--color-surface)] p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mobileMode === "write"}
              onClick={() => setMobileMode("write")}
              className={`min-h-[34px] px-3 text-xs font-semibold ${
                mobileMode === "write"
                  ? "bg-white text-[var(--color-heading)] shadow-xs"
                  : "text-[var(--color-muted)]"
              }`}
            >
              Write
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mobileMode === "preview"}
              onClick={() => setMobileMode("preview")}
              className={`min-h-[34px] px-3 text-xs font-semibold ${
                mobileMode === "preview"
                  ? "bg-white text-[var(--color-heading)] shadow-xs"
                  : "text-[var(--color-muted)]"
              }`}
            >
              Preview
            </button>
          </div>

          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--color-muted)]">
            <span
              className={`h-1.5 w-1.5 ${
                dirty ? "bg-amber-500" : "bg-[var(--color-primary)]"
              }`}
              aria-hidden="true"
            />
            <span>{mobileSaveIndicatorText}</span>
          </span>
        </div>
      </header>

      {/* Local Offline Draft Recovery Banner */}
      {recoveryBackup && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-900 sm:px-6"
        >
          <span>
            <strong>Unsaved local backup found</strong> from{" "}
            {new Date(recoveryBackup.savedAt).toLocaleString()}.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRestoreLocalBackup}
              className="border border-amber-400 bg-white px-2.5 py-1 font-semibold text-amber-950 hover:bg-amber-100"
            >
              Restore draft
            </button>
            <button
              type="button"
              onClick={handleDismissLocalBackup}
              className="px-2 py-1 font-semibold text-amber-800 hover:underline"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Inline Feedback Banners */}
      {errorMessage && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 border-b border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700 sm:px-6"
        >
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            aria-label="Dismiss error"
            className="text-red-500 hover:text-red-700"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {statusMessage && !errorMessage && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 border-b border-[var(--color-primary)]/20 bg-[var(--color-primary-tint)] px-4 py-2 text-xs font-medium text-[var(--color-primary)] sm:px-6"
        >
          <span>{statusMessage}</span>
          <div className="flex items-center gap-3">
            {published && slug && (
              <a
                href={`/blog/${slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold underline"
              >
                <span>View live</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              aria-label="Dismiss message"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Markdown Formatting Toolbar */}
      <div
        aria-label="Markdown formatting toolbar"
        className={`${toolbarVisibilityClass} sticky top-[101px] z-20 items-center gap-1 overflow-x-auto border-b border-[var(--color-border)] bg-white px-3 py-1.5 lg:top-[61px] lg:px-5`}
      >
        {(
          [
            { id: "h2", label: "H2", icon: Heading2 },
            { id: "h3", label: "H3", icon: Heading3 },
            { id: "bold", label: "Bold", icon: Bold },
            { id: "italic", label: "Italic", icon: Italic },
            { id: "quote", label: "Quote", icon: Quote },
            { id: "inlineCode", label: "Code", icon: Code },
            { id: "codeBlock", label: "Code block", icon: FileCode2 },
            { id: "list", label: "List", icon: List },
            { id: "link", label: "Link", icon: Link2 },
          ] as const
        ).map((tool) => {
          const Icon = tool.icon;
          return (
            <button
              key={tool.id}
              type="button"
              title={tool.label}
              aria-label={tool.label}
              onClick={() => runToolbarAction(tool.id)}
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1 border border-transparent px-2.5 text-xs font-semibold text-[var(--color-text)] transition-colors hover:border-[var(--color-border)] hover:bg-[var(--color-surface)] hover:text-[var(--color-heading)]"
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">{tool.label}</span>
            </button>
          );
        })}

        <span
          className="mx-1 h-5 w-px shrink-0 bg-[var(--color-border)]"
          aria-hidden="true"
        />

        <button
          type="button"
          disabled={uploadingInline}
          onClick={() => inlineImageInputRef.current?.click()}
          className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 border border-[var(--color-primary)]/30 bg-[var(--color-primary-tint)] px-3 text-xs font-semibold text-[var(--color-primary)] transition-colors hover:bg-[var(--color-primary)] hover:text-white disabled:opacity-50"
        >
          {uploadingInline ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <ImagePlus className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{uploadingInline ? "Uploading..." : "Upload Image"}</span>
        </button>
      </div>

      {/* Main Editor + Live Focus Mode Preview Canvas */}
      <form
        ref={formRef}
        onSubmit={(e) => {
          e.preventDefault();
          void handleSave(published ? "publish" : "draft");
        }}
        className={`grid flex-1 grid-cols-1 ${
          desktopMode === "split" ? "lg:grid-cols-2" : "lg:grid-cols-1"
        }`}
      >
        {/* Write Pane */}
        <section
          aria-label="Article editor"
          className={`${editorVisibilityClass} flex-col items-center bg-white px-4 py-6 pb-20 sm:px-8 sm:py-9 ${
            desktopMode === "split" ? "lg:border-r lg:border-[var(--color-border)]" : ""
          }`}
        >
          <div className="flex w-full max-w-[720px] flex-1 flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[var(--color-muted)]">
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="font-semibold uppercase tracking-wider text-[var(--color-primary)] hover:underline"
              >
                {topic.trim() || "Writing"}
              </button>
              <span>·</span>
              <span>{date}</span>
              {slug && (
                <>
                  <span>·</span>
                  <span className="truncate">/{slug}</span>
                </>
              )}
            </div>

            <input
              type="text"
              name="title"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                markDirty();
              }}
              placeholder="Article title..."
              aria-label="Article title"
              style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
              className="w-full border-0 bg-transparent p-0 text-3xl font-bold leading-tight text-[var(--color-heading)] placeholder:text-slate-300 focus:outline-none sm:text-4xl"
            />

            <textarea
              name="excerpt"
              value={excerpt}
              onChange={(e) => {
                setExcerpt(e.target.value);
                markDirty();
              }}
              rows={2}
              placeholder="Write a concise subtitle or excerpt..."
              aria-label="Article excerpt"
              style={{
                fontFamily: "var(--font-source-serif), Georgia, serif",
              }}
              className="w-full resize-none border-0 border-b border-[var(--color-border)] bg-transparent pb-3 text-base leading-relaxed text-[var(--color-muted)] placeholder:text-slate-300 focus:border-[var(--color-primary)] focus:outline-none sm:text-lg"
            />

            <textarea
              ref={textareaRef}
              name="body"
              value={body}
              onChange={(e) => {
                setBody(e.target.value);
                markDirty();
              }}
              onPaste={handleTextareaPaste}
              onDrop={handleTextareaDrop}
              placeholder="Start writing in Markdown... Paste or drop images directly, or tap Upload Image above."
              aria-label="Article Markdown body"
              className="min-h-[420px] w-full flex-1 resize-y border-0 bg-transparent pt-2 font-mono text-[15px] leading-[1.78] text-[var(--color-heading)] placeholder:text-slate-300 focus:outline-none sm:min-h-[540px] sm:text-sm"
            />
          </div>
        </section>

        {/* Live Editorial Focus Mode Preview Pane */}
        <section
          aria-label="Live article preview"
          className={`${previewVisibilityClass} flex-col items-center bg-[#fafaf8] px-4 py-6 pb-20 sm:px-8 sm:py-9`}
        >
          <article className="w-full min-w-0 max-w-[680px] text-[#1a1a1a]">
            {previewCoverSrc && (
              <div className="mb-6 overflow-hidden rounded-xl border border-[#e4e4e7]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewCoverSrc}
                  alt={title.trim() || "Article cover"}
                  className="max-h-[340px] w-full object-cover"
                />
              </div>
            )}
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#0f766e]">
              {topic.trim() || "Writing"}
            </p>
            <h1
              style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
              className="mt-2.5 text-3xl font-bold leading-[1.16] text-[#111111] sm:text-4xl"
            >
              {title.trim() || "Untitled Draft"}
            </h1>
            {excerpt.trim() && (
              <p
                style={{
                  fontFamily: "var(--font-source-serif), Georgia, serif",
                }}
                className="mt-3 text-lg leading-relaxed text-[#52525b]"
              >
                {excerpt.trim()}
              </p>
            )}
            <div className="mt-4 border-b border-[#e4e4e7] pb-4 font-mono text-xs text-[#71717a]">
              {formatBlogDate(date, "en")} · {readMins} min read · {words} words
            </div>

            <div
              style={{
                fontFamily: "var(--font-source-serif), Georgia, serif",
              }}
              className="mt-6 text-[17.5px] leading-[1.8]"
            >
              {body.trim() ? (
                <EditorialMarkdown content={body} />
              ) : (
                <p className="italic text-[#94a3b8]">
                  Start typing in Markdown to see your Focus Mode article
                  preview here...
                </p>
              )}
            </div>

            {aiAssisted && (
              <p className="mt-12 border-t border-[#dddddd] pt-6 font-sans text-sm leading-relaxed text-[#666666]">
                {getDictionary("en").blog.aiAssistedNote}
              </p>
            )}
          </article>
        </section>

        {/* Slide-Over Post Settings Drawer (kept mounted so staged cover files survive closing the drawer) */}
        <div
          aria-hidden={!settingsOpen}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSettingsOpen(false);
          }}
          className={`fixed inset-0 z-50 flex justify-end bg-slate-900/35 transition-opacity ${
            settingsOpen
              ? "pointer-events-auto opacity-100"
              : "pointer-events-none hidden opacity-0"
          }`}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Post settings"
            className="flex h-full w-full max-w-[400px] flex-col overflow-y-auto border-l border-[var(--color-border)] bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4">
              <h2 className="text-base font-bold text-[var(--color-heading)]">
                Post Settings
              </h2>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="inline-flex min-h-[38px] items-center gap-1 border border-[var(--color-border)] px-3 text-xs font-semibold text-[var(--color-heading)] hover:bg-[var(--color-surface)]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Done</span>
              </button>
            </div>

            <div className="flex flex-1 flex-col gap-5 p-5">
              <label className="block space-y-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                <span>URL Slug</span>
                <input
                  type="text"
                  name="slug"
                  value={slug}
                  onChange={(e) => {
                    setSlug(e.target.value);
                    markDirty();
                  }}
                  placeholder="auto-generated-from-title"
                  className="w-full border border-[var(--color-border)] bg-white px-3 py-2 font-mono text-sm font-normal text-[var(--color-heading)]"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                  <span>Topic</span>
                  <input
                    type="text"
                    name="topic"
                    value={topic}
                    onChange={(e) => {
                      setTopic(e.target.value);
                      markDirty();
                    }}
                    placeholder="AI Engineering"
                    className="w-full border border-[var(--color-border)] bg-white px-3 py-2 text-sm font-normal text-[var(--color-heading)]"
                  />
                </label>

                <label className="block space-y-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                  <span>Date (YYYY-MM)</span>
                  <input
                    type="text"
                    name="date"
                    value={date}
                    onChange={(e) => {
                      setDate(e.target.value);
                      markDirty();
                    }}
                    placeholder="2026-12"
                    className="w-full border border-[var(--color-border)] bg-white px-3 py-2 font-mono text-sm font-normal text-[var(--color-heading)]"
                  />
                </label>
              </div>

              <ThumbnailField
                label="Cover Image (Optional)"
                currentImageUrl={coverImageUrl}
                framingMode="frame"
                initialFrame={initialPost?.metadata.thumbnailFrame}
                onPreviewChange={(url) => {
                  setCoverPreviewUrl(url);
                  if (hasHydratedCoverRef.current) {
                    markDirty();
                  } else {
                    hasHydratedCoverRef.current = true;
                  }
                }}
                onFrameChange={() => {
                  markDirty();
                }}
              />

              <div className="space-y-3 border-t border-[var(--color-border)] pt-4 text-sm text-[var(--color-heading)]">
                <label className="flex cursor-pointer items-center gap-2.5 font-medium">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => {
                      setFeatured(e.target.checked);
                      markDirty();
                    }}
                  />
                  <span>Featured article on /blog</span>
                </label>

                <label className="flex cursor-pointer items-center gap-2.5 font-medium">
                  <input
                    type="checkbox"
                    checked={showInNews}
                    onChange={(e) => {
                      setShowInNews(e.target.checked);
                      markDirty();
                    }}
                  />
                  <span>Also show in Recent News</span>
                </label>

                <label className="flex cursor-pointer items-start gap-2.5 font-medium">
                  <input
                    type="checkbox"
                    className="mt-0.5"
                    checked={aiAssisted}
                    onChange={(e) => {
                      setAiAssisted(e.target.checked);
                      markDirty();
                    }}
                  />
                  <span>
                    Written with AI assistance
                    <span className="block text-xs font-normal text-[var(--color-muted)]">
                      Shows a disclosure note at the end of the article.
                    </span>
                  </span>
                </label>
              </div>

              {postId && (
                <div className="mt-auto space-y-2.5 border-t border-[var(--color-border)] pt-5">
                  {published && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => {
                        setSettingsOpen(false);
                        void handleSave("draft");
                      }}
                      className="min-h-[40px] w-full border border-[var(--color-border)] bg-white px-3 py-2 text-xs font-semibold text-[var(--color-heading)] hover:bg-[var(--color-surface)] disabled:opacity-50"
                    >
                      Move to Draft (Unpublish)
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleDeletePost()}
                    className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700 hover:border-red-400 hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Delete Post</span>
                  </button>
                </div>
              )}
            </div>
          </aside>
        </div>
      </form>

      {/* Sticky Bottom Stats Footer */}
      <footer className="sticky bottom-0 z-20 flex items-center justify-between border-t border-[var(--color-border)] bg-white px-4 py-2 font-mono text-[11px] text-[var(--color-muted)] sm:px-5">
        <span>
          {words} {words === 1 ? "word" : "words"} · {readMins} min read
        </span>
        <span className="hidden lg:inline">
          ⌘S Save · ⌘B Bold · ⌘I Italic · ⌘K Link · Paste/drop images to upload
        </span>
      </footer>
    </div>
  );
}
