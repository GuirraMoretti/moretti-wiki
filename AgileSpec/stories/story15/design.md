# Story 15 — Design

## 1. `ThumbnailField.tsx` Action Hierarchy & Existing-Image Cropping
- Update `src/components/admin/ThumbnailField.tsx`:
  - Derive `cropSourceUrl = objectUrl ?? existingPreview` and `cropFileName = selectedFile?.name ?? deriveFileNameFromUrl(currentImageUrl) ?? "thumbnail.jpg"`.
  - When `kind === "image"` and `activePreviewUrl` is present:
    - Render a clean **existing-photo card layout** (thumbnail preview on the left + action cluster on the right) instead of making the whole box click-to-upload:
      - **Primary button (`bg-[var(--color-primary)] text-white`):** `Edit / Crop Thumbnail` (`onClick={() => setCropOpen(true)}`).
      - **Secondary button (`border border-[var(--color-border)] bg-white`):** `Upload new photo` (`onClick={() => inputRef.current?.click()}`).
      - **Tertiary/destructive action:** `Clear selection` (when a new/cropped file is staged) or `Remove current photo` toggle (when only the saved image exists).
    - Keep drag-and-drop support (`onDragOver` / `onDrop`) on the container so dragging a new file over it still replaces the photo smoothly.
  - When `activePreviewUrl` is absent (new entry or photo removed):
    - Keep the existing dashed drag-and-drop upload zone as the primary interaction.
  - Render `ImageCropModal` whenever `cropOpen && cropSourceUrl` (no longer requiring `selectedFile && objectUrl`!).

## 2. `ImageCropModal.tsx` Same-Origin Canvas Support
- Verify `src/components/admin/ImageCropModal.tsx` sets `crossOrigin="anonymous"` on the source `<img>` element used for `<canvas>` drawing so proxied `/api/assets/...` images always export cleanly via `canvas.toBlob()`.

## 3. Live Preview Integration
- Because `handleCropApply` calls `applyFile(croppedFile, false)`, `objectUrl` updates automatically and triggers `onPreviewChange(activePreviewUrl)` — so `EntryLivePreview` in `/admin/feed` (including `Recent News`, `Project Card`, `Research Card`, and `Story Modal`) reflects the newly cropped thumbnail immediately before saving.

## 4. Testing Strategy
- Add unit/component tests (`src/components/admin/ThumbnailField.test.tsx`):
  - With `currentImageUrl` provided: renders `Edit / Crop Thumbnail` (primary) and `Upload new photo` (secondary); clicking `Edit / Crop Thumbnail` opens `ImageCropModal` with the proxied image URL without uploading a new file first.
  - Without `currentImageUrl`: renders the drag-and-drop upload zone and does not show `Edit / Crop Thumbnail`.
  - `kind="pdf"` remains unaffected.
- Verification gate: `npm test && npm run typecheck && npm run lint && npm run build`.
