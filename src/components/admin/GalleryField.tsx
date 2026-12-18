"use client";

import { useEffect, useRef, useState, type DragEvent } from "react";
import { ArrowLeft, ArrowRight, Images, X } from "lucide-react";
import { toPublicAssetUrl } from "@/lib/supabase/assets";
import { validateUploadFile } from "@/lib/admin/form-helpers";

interface GalleryFieldProps {
  initialUrls?: string[];
  onPreviewChange?: (previewUrls: string[]) => void;
}

interface PendingFile {
  id: string;
  file: File;
  objectUrl: string;
}

export function GalleryField({
  initialUrls = [],
  onPreviewChange,
}: GalleryFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [existingUrls, setExistingUrls] = useState<string[]>(initialUrls);
  const [pendingFiles, setPendingFiles] = useState<PendingFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      for (const item of pendingFiles) {
        URL.revokeObjectURL(item.objectUrl);
      }
    };
    // Cleanup on unmount only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const syncFileInput = (nextPending: PendingFile[]) => {
    if (!inputRef.current) return;
    if (nextPending.length === 0) {
      inputRef.current.value = "";
      return;
    }
    if (typeof DataTransfer !== "undefined") {
      const dt = new DataTransfer();
      for (const item of nextPending) {
        dt.items.add(item.file);
      }
      inputRef.current.files = dt.files;
    }
  };

  const onPreviewChangeRef = useRef(onPreviewChange);
  onPreviewChangeRef.current = onPreviewChange;

  useEffect(() => {
    const resolvedExisting = existingUrls
      .map((u) => toPublicAssetUrl(u))
      .filter((u): u is string => Boolean(u));
    const pendingPreview = pendingFiles.map((p) => p.objectUrl);
    onPreviewChangeRef.current?.([...resolvedExisting, ...pendingPreview]);
  }, [existingUrls, pendingFiles]);

  const addFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setError(null);

    const added: PendingFile[] = [];
    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      const check = validateUploadFile(file, "image");
      if (!check.ok) {
        setError(check.error);
        continue;
      }
      const objectUrl =
        typeof URL.createObjectURL === "function"
          ? URL.createObjectURL(file)
          : "";
      added.push({
        id: `${Date.now()}-${i}-${file.name}`,
        file,
        objectUrl,
      });
    }

    if (added.length > 0) {
      const next = [...pendingFiles, ...added];
      setPendingFiles(next);
      syncFileInput(next);
    }
  };

  const removeExisting = (index: number) => {
    setExistingUrls((prev) => prev.filter((_, idx) => idx !== index));
  };

  const moveExisting = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= existingUrls.length) return;
    setExistingUrls((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  };

  const removePending = (id: string) => {
    const target = pendingFiles.find((p) => p.id === id);
    if (target?.objectUrl) URL.revokeObjectURL(target.objectUrl);
    const next = pendingFiles.filter((p) => p.id !== id);
    setPendingFiles(next);
    syncFileInput(next);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    addFiles(event.dataTransfer.files);
  };

  const totalCount = existingUrls.length + pendingFiles.length;

  return (
    <div className="space-y-3 border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
      {existingUrls.map((url, idx) => (
        <input
          key={`${url}-${idx}`}
          type="hidden"
          name="existing_gallery_url"
          value={url}
        />
      ))}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-heading)]">
          Carousel Gallery Photos (Optional · {totalCount} added)
        </span>
      </div>

      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setIsDragging(false);
        }}
        onDrop={handleDrop}
        className={`flex cursor-pointer items-center justify-center gap-3 border-2 border-dashed p-4 text-center transition-colors ${
          isDragging
            ? "border-[var(--color-primary)] bg-[var(--color-primary-tint)]"
            : "border-slate-300 bg-white hover:border-[var(--color-primary)]"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          name="gallery_files"
          accept="image/*"
          multiple
          aria-label="Carousel gallery photos"
          onChange={(e) => addFiles(e.target.files)}
          className="sr-only"
        />
        <Images
          className="h-5 w-5 shrink-0 text-[var(--color-primary)]"
          aria-hidden="true"
        />
        <span className="text-xs font-medium text-[var(--color-heading)]">
          Drag &amp; drop multiple photos here, or click to add slides to the
          story carousel
        </span>
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-red-700">
          {error}
        </p>
      )}

      {totalCount > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {existingUrls.map((url, idx) => {
            const preview = toPublicAssetUrl(url) ?? url;
            return (
              <div
                key={`existing-${url}-${idx}`}
                className="relative border border-[var(--color-border)] bg-white p-1.5"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={preview}
                  alt={`Gallery photo ${idx + 1}`}
                  className="h-20 w-full object-cover"
                />
                <div className="mt-1.5 flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label="Move slide left"
                      disabled={idx === 0}
                      onClick={() => moveExisting(idx, -1)}
                      className="border border-[var(--color-border)] p-0.5 text-[var(--color-muted)] hover:text-[var(--color-heading)] disabled:opacity-30"
                    >
                      <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label="Move slide right"
                      disabled={idx === existingUrls.length - 1}
                      onClick={() => moveExisting(idx, 1)}
                      className="border border-[var(--color-border)] p-0.5 text-[var(--color-muted)] hover:text-[var(--color-heading)] disabled:opacity-30"
                    >
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await navigator.clipboard?.writeText(
                            `![Caption](${preview})`
                          );
                          setCopiedIndex(idx);
                          window.setTimeout(() => setCopiedIndex(null), 1500);
                        } catch {
                          // ignore
                        }
                      }}
                      className="border border-[var(--color-border)] px-1 py-0.5 font-mono text-[10px] text-[var(--color-primary)] hover:border-[var(--color-primary)]"
                      title="Copy Markdown image snippet"
                    >
                      {copiedIndex === idx ? "Copied" : "MD"}
                    </button>
                  </div>
                  <button
                    type="button"
                    aria-label="Remove gallery photo"
                    onClick={() => removeExisting(idx)}
                    className="p-0.5 text-red-600 hover:text-red-800"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}

          {pendingFiles.map((item, idx) => (
            <div
              key={item.id}
              className="relative border border-[var(--color-primary)] bg-white p-1.5"
            >
              {item.objectUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.objectUrl}
                  alt={`New gallery photo ${idx + 1}`}
                  className="h-20 w-full object-cover"
                />
              )}
              <div className="mt-1.5 flex items-center justify-between gap-1">
                <span className="truncate text-[10px] font-semibold text-[var(--color-primary)]">
                  New
                </span>
                <button
                  type="button"
                  aria-label="Remove new gallery photo"
                  onClick={() => removePending(item.id)}
                  className="p-0.5 text-red-600 hover:text-red-800"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
