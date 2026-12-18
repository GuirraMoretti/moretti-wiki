"use client";

import { useEffect, useRef, useState, type DragEvent } from "react";
import { Crop, RotateCcw, Trash2, Upload, X } from "lucide-react";
import { toPublicAssetUrl } from "@/lib/supabase/assets";
import { validateUploadFile } from "@/lib/admin/form-helpers";
import type { ThumbnailFrame } from "@/lib/content/types";
import { getThumbnailImageStyle } from "@/lib/content/thumbnail-frame";
import { ImageCropModal } from "./ImageCropModal";

interface ThumbnailFieldProps {
  currentImageUrl?: string | null;
  inputName?: string;
  currentUrlInputName?: string;
  removeInputName?: string;
  label?: string;
  accept?: string;
  kind?: "image" | "pdf";
  cropAspect?: { width: number; height: number };
  autoOpenCrop?: boolean;
  roundedPreview?: boolean;
  /** "crop" exports a new cropped File; "frame" stores non-destructive focal x/y/zoom */
  framingMode?: "crop" | "frame";
  initialFrame?: ThumbnailFrame;
  onPreviewChange?: (previewUrl: string | null) => void;
  onFrameChange?: (frame: ThumbnailFrame | undefined) => void;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function deriveFileNameFromUrl(url?: string | null): string {
  if (!url) return "thumbnail.jpg";
  const clean = url.split("?")[0] ?? "";
  const segment = clean.split("/").pop()?.trim();
  return segment || "thumbnail.jpg";
}

export function ThumbnailField({
  currentImageUrl,
  inputName = "image_file",
  currentUrlInputName = "current_image_url",
  removeInputName = "remove_image",
  label = "Thumbnail Photo (Optional, max 5 MB)",
  accept = "image/*",
  kind = "image",
  cropAspect = { width: 4, height: 3 },
  autoOpenCrop = false,
  roundedPreview = false,
  framingMode = "crop",
  initialFrame,
  onPreviewChange,
  onFrameChange,
}: ThumbnailFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [frame, setFrame] = useState<ThumbnailFrame | undefined>(initialFrame);
  const [cropOpen, setCropOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [removeCurrent, setRemoveCurrent] = useState(false);

  const existingPreview =
    kind === "image"
      ? toPublicAssetUrl(currentImageUrl)
      : currentImageUrl
        ? "/resume.pdf"
        : null;

  useEffect(() => {
    return () => {
      if (objectUrl && typeof URL.revokeObjectURL === "function") {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [objectUrl]);

  const syncFileInput = (file: File | null) => {
    if (!inputRef.current) return;
    if (!file) {
      inputRef.current.value = "";
      return;
    }
    if (typeof DataTransfer !== "undefined") {
      const dt = new DataTransfer();
      dt.items.add(file);
      inputRef.current.files = dt.files;
    }
  };

  const applyFile = (file: File | null, shouldAutoCrop = autoOpenCrop) => {
    setError(null);
    if (objectUrl && typeof URL.revokeObjectURL === "function") {
      URL.revokeObjectURL(objectUrl);
      setObjectUrl(null);
    }

    if (!file) {
      setSelectedFile(null);
      setCropOpen(false);
      syncFileInput(null);
      return;
    }

    const check = validateUploadFile(file, kind);
    if (!check.ok) {
      setError(check.error);
      setSelectedFile(null);
      syncFileInput(null);
      return;
    }

    setRemoveCurrent(false);
    setSelectedFile(file);
    if (kind === "image" && typeof URL.createObjectURL === "function") {
      setObjectUrl(URL.createObjectURL(file));
      if (shouldAutoCrop) {
        setCropOpen(true);
      }
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);

    const file = event.dataTransfer.files?.[0] ?? null;
    if (!file) return;

    syncFileInput(file);
    applyFile(file);
  };

  const handleCropApply = (croppedFile: File) => {
    setCropOpen(false);
    syncFileInput(croppedFile);
    applyFile(croppedFile, false);
  };

  const handleFrameApply = (nextFrame: ThumbnailFrame) => {
    setCropOpen(false);
    setFrame(nextFrame);
    onFrameChange?.(nextFrame);
  };

  const activePreviewUrl = removeCurrent
    ? null
    : (objectUrl ?? existingPreview);
  const onPreviewChangeRef = useRef(onPreviewChange);
  onPreviewChangeRef.current = onPreviewChange;

  useEffect(() => {
    onPreviewChangeRef.current?.(activePreviewUrl);
  }, [activePreviewUrl]);

  const hasActiveImage = kind === "image" && Boolean(activePreviewUrl);
  const cropFileName =
    selectedFile?.name ?? deriveFileNameFromUrl(currentImageUrl);

  return (
    <div className="space-y-2.5 border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
      <input
        type="hidden"
        name={currentUrlInputName}
        value={currentImageUrl ?? ""}
      />
      {removeCurrent && (
        <input type="hidden" name={removeInputName} value="on" />
      )}
      {framingMode === "frame" && frame && !removeCurrent && (
        <>
          <input type="hidden" name="thumbnail_frame_x" value={frame.x} />
          <input type="hidden" name="thumbnail_frame_y" value={frame.y} />
          <input type="hidden" name="thumbnail_frame_zoom" value={frame.zoom} />
        </>
      )}
      <input
        ref={inputRef}
        type="file"
        name={inputName}
        accept={accept}
        aria-label={label}
        onChange={(e) => applyFile(e.target.files?.[0] ?? null)}
        className="sr-only"
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-heading)]">
          {label}
        </span>

        {selectedFile && !hasActiveImage && (
          <button
            type="button"
            onClick={() => applyFile(null)}
            className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:underline"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear selection</span>
          </button>
        )}
      </div>

      {hasActiveImage && activePreviewUrl ? (
        /* Existing / Staged Image Card: Edit / Crop Thumbnail is primary; Upload new photo is secondary */
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            setIsDragging(false);
          }}
          onDrop={handleDrop}
          className={`flex flex-col items-start gap-4 border p-4 transition-colors sm:flex-row sm:items-center ${
            isDragging
              ? "border-[var(--color-primary)] bg-[var(--color-primary-tint)]"
              : "border-[var(--color-border)] bg-white"
          }`}
        >
          <div
            className={`h-24 w-28 shrink-0 overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)] ${
              roundedPreview ? "rounded-xl" : ""
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activePreviewUrl}
              alt="Image preview"
              style={
                framingMode === "frame"
                  ? getThumbnailImageStyle(frame)
                  : undefined
              }
              className="h-full w-full object-cover"
            />
          </div>

          <div className="min-w-0 flex-1 space-y-2.5">
            <div>
              <p className="truncate text-sm font-semibold text-[var(--color-heading)]">
                {selectedFile ? selectedFile.name : "Current saved thumbnail"}
              </p>
              <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                {selectedFile
                  ? `${formatFileSize(selectedFile.size)} · Ready to upload on Save`
                  : "Crop or re-frame this thumbnail, or upload a replacement photo."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setCropOpen(true)}
                className="inline-flex items-center gap-1.5 bg-[var(--color-primary)] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--color-primary-hover)]"
              >
                <Crop className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit / Crop Thumbnail</span>
              </button>

              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1.5 border border-[var(--color-border)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--color-heading)] transition-colors hover:bg-[var(--color-surface)]"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Upload new photo</span>
              </button>

              {selectedFile ? (
                <button
                  type="button"
                  onClick={() => applyFile(null)}
                  className="inline-flex items-center gap-1.5 border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:border-red-400 hover:bg-red-50"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Clear selection</span>
                </button>
              ) : (
                existingPreview && (
                  <button
                    type="button"
                    onClick={() => setRemoveCurrent(true)}
                    className="inline-flex items-center gap-1.5 border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:border-red-400 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Remove photo</span>
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Empty Image or PDF Drag & Drop Zone */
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
          className={`flex cursor-pointer flex-col items-center justify-center gap-3 border-2 border-dashed p-5 text-center transition-colors sm:flex-row sm:text-left ${
            isDragging
              ? "border-[var(--color-primary)] bg-[var(--color-primary-tint)]"
              : "border-slate-300 bg-white hover:border-[var(--color-primary)]"
          }`}
        >
          <div className="flex h-14 w-14 shrink-0 items-center justify-center border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-primary)]">
            <Upload className="h-5 w-5" aria-hidden="true" />
          </div>

          <div className="min-w-0 flex-1">
            {selectedFile ? (
              <>
                <p className="truncate text-sm font-semibold text-[var(--color-heading)]">
                  {selectedFile.name}
                </p>
                <p className="mt-0.5 text-xs text-[var(--color-primary)]">
                  {formatFileSize(selectedFile.size)} · Ready to upload on Save
                </p>
              </>
            ) : (
              <>
                <p className="text-sm font-semibold text-[var(--color-heading)]">
                  Drag &amp; drop a {kind === "pdf" ? "PDF" : "photo"} here, or
                  click to browse
                </p>
                <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                  {kind === "pdf"
                    ? "PDF document up to 10 MB"
                    : "JPG, PNG, or WebP up to 5 MB"}
                </p>
              </>
            )}

            {kind === "pdf" &&
              !selectedFile &&
              existingPreview &&
              !removeCurrent && (
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <a
                    href={existingPreview}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="inline-block text-xs font-semibold text-[var(--color-primary)] underline"
                  >
                    View current CV PDF ↗
                  </a>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setRemoveCurrent(true);
                    }}
                    className="inline-flex items-center gap-1 border border-red-200 bg-white px-2.5 py-1 text-xs font-semibold text-red-700 hover:border-red-400 hover:bg-red-50"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                    <span>Remove PDF</span>
                  </button>
                </div>
              )}
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="text-xs font-medium text-red-700">
          {error}
        </p>
      )}

      {existingPreview && !selectedFile && removeCurrent && (
        <div className="flex flex-wrap items-center justify-between gap-2 border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          <span>
            Current {kind === "pdf" ? "PDF" : "photo"} will be removed when you
            save.
          </span>
          <button
            type="button"
            onClick={() => setRemoveCurrent(false)}
            className="inline-flex items-center gap-1 border border-amber-300 bg-white px-2.5 py-1 font-semibold text-amber-950 hover:bg-amber-100"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Undo</span>
          </button>
        </div>
      )}

      {cropOpen && activePreviewUrl && kind === "image" && (
        <ImageCropModal
          imageSrc={activePreviewUrl}
          fileName={cropFileName}
          aspectWidth={cropAspect.width}
          aspectHeight={cropAspect.height}
          roundedPreview={roundedPreview}
          mode={framingMode}
          initialFrame={frame}
          onCancel={() => setCropOpen(false)}
          onApply={handleCropApply}
          onApplyFrame={handleFrameApply}
        />
      )}
    </div>
  );
}
