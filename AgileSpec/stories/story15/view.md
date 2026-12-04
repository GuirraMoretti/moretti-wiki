# Story 15 — View Specification

## 1. `ThumbnailField` When an Image Already Exists (Edit Mode or Staged File)
- Sharp bordered container (`border border-[var(--color-border)] bg-[var(--color-surface)] p-4`) that still accepts drag-and-drop replacement.
- Left: Thumbnail preview (`h-24 w-28 border object-cover`, or `rounded-xl` when `roundedPreview` is enabled for Profile headshot).
- Right:
  - Status text (`Current saved thumbnail` or `{filename} · Ready to upload on Save`).
  - Action row:
    1. **Primary CTA:** `Edit / Crop Thumbnail` (`bg-[var(--color-primary)] text-white px-3.5 py-1.5 text-xs font-semibold`, with `Crop` icon).
    2. **Secondary Action:** `Upload new photo` (`border border-[var(--color-border)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--color-heading)]`, with `Upload` icon).
    3. **Destructive Link:** `Clear selection` (if staged) or `Remove current photo` checkbox (if saved).

## 2. `ThumbnailField` When No Image Exists (Empty / New Mode)
- Unchanged dashed drag-and-drop upload zone (`Drag & drop a photo here, or click to browse`).
