"use client";

import { useEffect, useRef, useState, type DragEvent } from "react";
import { Crop, Upload, X } from "lucide-react";
import { toPublicAssetUrl } from "@/lib/supabase/assets";
import { validateUploadFile } from "@/lib/admin/form-helpers";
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
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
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
}: ThumbnailFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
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
      if (objectUrl) URL.revokeObjectURL(objectUrl);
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
    if (objectUrl) {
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

  const activePreviewUrl = removeCurrent ? null : (objectUrl ?? existingPreview);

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

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-heading)]">
          {label}
        </span>

        <div className="flex items-center gap-3">
          {kind === "image" && selectedFile && objectUrl && (
            <button
              type="button"
              onClick={() => setCropOpen(true)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:underline"
            >
              <Crop className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Crop photo</span>
            </button>
          )}
          {selectedFile && (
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
      </div>

      {/* Drag & Drop Zone */}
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
        <input
          ref={inputRef}
          type="file"
          name={inputName}
          accept={accept}
          aria-label={label}
          onChange={(e) => applyFile(e.target.files?.[0] ?? null)}
          className="sr-only"
        />

        {kind === "image" && activePreviewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={activePreviewUrl}
            alt="Image preview"
            className={`h-24 w-28 shrink-0 border border-[var(--color-border)] object-cover ${
              roundedPreview ? "rounded-xl" : ""
            }`}
          />
        ) : (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-primary)]">
            <Upload className="h-5 w-5" aria-hidden="true" />
          </div>
        )}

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

          {kind === "pdf" && !selectedFile && existingPreview && !removeCurrent && (
            <a
              href={existingPreview}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="mt-1.5 inline-block text-xs font-semibold text-[var(--color-primary)] underline"
            >
              View current CV PDF ↗
            </a>
          )}
        </div>
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-red-700">
          {error}
        </p>
      )}

      {existingPreview && !selectedFile && (
        <label className="inline-flex items-center gap-1.5 text-xs text-red-700">
          <input
            type="checkbox"
            checked={removeCurrent}
            onChange={(e) => setRemoveCurrent(e.target.checked)}
          />
          <span>Remove current {kind === "pdf" ? "PDF" : "photo"}</span>
        </label>
      )}

      {cropOpen && objectUrl && selectedFile && (
        <ImageCropModal
          imageSrc={objectUrl}
          fileName={selectedFile.name}
          aspectWidth={cropAspect.width}
          aspectHeight={cropAspect.height}
          roundedPreview={roundedPreview}
          onCancel={() => setCropOpen(false)}
          onApply={handleCropApply}
        />
      )}
    </div>
  );
}
