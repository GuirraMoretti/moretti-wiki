# Story 15 — Acceptance Criteria

## Story
As the site owner, I want to crop/re-frame an existing thumbnail directly when editing any entry in `/admin/feed` (or headshot in `/admin/profile`) without re-uploading, making "Edit / Crop Thumbnail" the primary action and "Upload new photo" a secondary action whenever an image already exists.

## Normal Cases

### 1. Edit / Crop Existing Thumbnail (Without Re-Uploading)
- When editing an existing entry in `/admin/feed` (Milestone, Post, Project, Research, Honor, Note, Certification) or profile headshot in `/admin/profile` that already has a saved image (`currentImageUrl`), `ThumbnailField` displays **`Edit / Crop Thumbnail`** as the primary action button.
- Clicking **`Edit / Crop Thumbnail`** opens `ImageCropModal` loaded with the current saved image (served via own-domain `/api/assets/...` or `/api/headshot`, avoiding cross-origin canvas taint).
- Applying a crop in `ImageCropModal` produces a cropped `File`, attaches it to the form's file input (`image_file`), immediately updates both the `ThumbnailField` preview and the `/admin/feed` **Live Preview** (`EntryLivePreview`), and persists the newly framed image when the user clicks **Save Entry** / **Save Profile**.

### 2. "Upload New Photo" as Secondary Action
- When an image already exists (`activePreviewUrl` is present), **`Upload new photo`** is presented as a clear secondary action (bordered button / drag-and-drop fallback) rather than the primary CTA.
- When no image exists yet (creating a new entry or after checking "Remove current photo"), the drag-and-drop upload zone remains the primary prompt.

### 3. Existing Behavior Preserved
- Uploading a new photo via click or drag-and-drop continues to work, validates file type/size (`<= 5 MB`), supports cropping right after selection, and supports `"Clear selection"` / `"Remove current photo"`.
- PDF mode (`kind="pdf"`, used for CV upload in `/admin/profile`) is completely unaffected.

## Edge Cases
- **Same-origin canvas safety:** `ImageCropModal` receives the own-domain proxied URL (`toPublicAssetUrl(currentImageUrl)`) with `crossOrigin="anonymous"` so `<canvas>.toBlob()` succeeds reliably without tainted-canvas errors.
- **Cancel crop on existing image:** Clicking Cancel in `ImageCropModal` closes the modal cleanly without clearing or modifying the existing thumbnail or `current_image_url`.
- **Re-crop multiple times before saving:** After cropping an existing image once, clicking `Edit / Crop Thumbnail` again opens the cropper on the latest image (`objectUrl ?? existingPreview`) cleanly without leaking old blob URLs.
- **Permanent QA regression coverage:** Automated tests verify that `ThumbnailField` with `currentImageUrl` renders `Edit / Crop Thumbnail` as primary action, opens `ImageCropModal` without needing a new file upload, and renders `Upload new photo` as a secondary action.
