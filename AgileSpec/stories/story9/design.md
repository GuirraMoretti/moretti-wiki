# Story 9 — Design

## Pure Crop Math Helper (`src/lib/admin/crop-math.ts`)
- `computeCropTransform(naturalWidth, naturalHeight, frameWidth, frameHeight, zoom, offsetX, offsetY)`:
  - Computes cover scale (`Math.max(frameWidth / naturalWidth, frameHeight / naturalHeight) * zoom`), clamped pan bounds (`maxOffsetX`, `maxOffsetY`), and the exact source rectangle (`sx`, `sy`, `sWidth`, `sHeight`) for `ctx.drawImage(...)`.
  - Pure & unit-tested with zero browser DOM dependency.

## Interactive Crop Modal (`src/components/admin/ImageCropModal.tsx`)
- Client component using native Pointer Events (`onPointerDown`, `onPointerMove`, `onPointerUp`) + zoom `<input type="range" min={1} max={3} step={0.05} />` + HTML5 `<canvas>` (`canvas.toBlob(..., "image/jpeg", 0.92)` → `new File([blob], ...)`).
- Zero external heavy crop libraries required.
- Accepts `imageSrc`, `fileName`, `aspectWidth`, `aspectHeight`, `roundedPreview?`, `onCancel`, and `onApply(croppedFile: File)`.

## Integration
- `src/components/admin/ThumbnailField.tsx`:
  - Adds optional `cropAspect?: { width: number; height: number }` and `autoOpenCrop?: boolean` props.
  - Shows a **"Crop photo"** button whenever an image file is selected; opens `ImageCropModal` and replaces the `<input type="file">` file via `DataTransfer` + updates the live preview URL when **"Apply Crop"** is clicked.
- `src/components/admin/ProfileEditorForm.tsx`:
  - Enables `cropAspect={{ width: 220, height: 250 }}` and `autoOpenCrop={true}` on the Headshot uploader so dropping/picking a headshot opens the cropper immediately.
- `src/components/landing/LandingIntro.tsx`:
  - Adds `rounded-xl` (`12px`) to the headshot `<img>` and placeholder frame.

## Testing Strategy
- Unit tests in `src/lib/admin/crop-math.test.ts` verifying cover scaling, zoom clamping, and source rectangle bounds (ensuring zero empty edges).
- Component tests in `src/components/admin/AdminCrud.test.tsx` verifying the "Crop photo" button & modal open/close/reset behavior.
