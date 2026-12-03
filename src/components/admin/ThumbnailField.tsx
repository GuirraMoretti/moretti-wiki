"use client";

import { toPublicAssetUrl } from "@/lib/supabase/assets";

interface ThumbnailFieldProps {
  currentImageUrl?: string | null;
  label?: string;
}

export function ThumbnailField({
  currentImageUrl,
  label = "Thumbnail Photo (Optional, max 5 MB)",
}: ThumbnailFieldProps) {
  const previewSrc = toPublicAssetUrl(currentImageUrl);

  return (
    <div className="space-y-2 border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
      <input
        type="hidden"
        name="current_image_url"
        value={currentImageUrl ?? ""}
      />

      <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-heading)]">
        {label}
      </span>

      <div className="flex flex-wrap items-center gap-4">
        {previewSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={previewSrc}
            alt="Current thumbnail"
            className="h-16 w-24 border border-[var(--color-border)] object-cover"
          />
        ) : (
          <div className="flex h-16 w-24 items-center justify-center border border-dashed border-slate-300 bg-white text-[10px] font-semibold uppercase text-slate-400">
            No image
          </div>
        )}

        <div className="flex-1 space-y-2">
          <input
            type="file"
            name="image_file"
            accept="image/*"
            aria-label={label}
            className="block w-full text-xs text-slate-600 file:mr-3 file:border file:border-slate-300 file:bg-white file:px-3 py-1 file:py-1.5 file:text-xs file:font-semibold file:text-[var(--color-heading)]"
          />

          {previewSrc && (
            <label className="inline-flex items-center gap-1.5 text-xs text-red-700">
              <input type="checkbox" name="remove_image" />
              <span>Remove current photo</span>
            </label>
          )}
        </div>
      </div>
    </div>
  );
}
