# Story 9 — Acceptance Criteria

**Story:** As the site owner, I want the landing page headshot to have rounded corners and an interactive photo cropper (pan + zoom) in `/admin` so I can frame my photo before uploading.

## Normal Case

1. **Rounded Home Headshot:**
   - On the landing page (`/[locale]`), the headshot image (and its empty placeholder frame) renders with clean rounded corners (`rounded-xl` / `12px`, matching `matheus.wiki`'s `.landing-headshot`), while the rest of the site preserves its sharp minimalist editorial aesthetic.
2. **Interactive Photo Cropper in `/admin`:**
   - When selecting or dropping an image in `ThumbnailField` (Headshot in `/admin/profile` as well as item thumbnails in Honors/News/Research/Projects), the admin can click **"Crop photo"** (or automatically open the crop modal when cropping is enabled, e.g., on Headshot).
   - Inside the crop modal, the admin can:
     - **Drag / pan** the image with mouse or touch pointer events to center the subject.
     - **Zoom** smoothly (`1x` to `3x`) using a range slider.
     - See a live framed preview matching the exact output aspect ratio (portrait `220:250` for headshot, `4:3` for card thumbnails).
     - Click **"Apply Crop"** to export a crisp cropped JPEG/PNG `File` via HTML5 `<canvas>`, immediately updating the live preview and syncing the cropped `File` into the form's `<input type="file">` so clicking **Save** uploads the cropped image to Supabase Storage.
3. **Cancel / Reset:**
   - Clicking **"Cancel"** closes the crop modal without altering the currently selected image.
   - Clicking **"Reset"** resets zoom to `1x` and pan offset to `(0, 0)`.

## Edge Cases

1. **Non-image files (CV PDF):** The cropper is never shown for `kind="pdf"` uploaders.
2. **Small or non-square source images:** The crop math clamps pan offsets so the image always covers the crop frame without leaving blank/transparent edges.
3. **Keyboard accessibility:** Pressing `Escape` closes the crop modal cleanly.
4. **Memory cleanup:** Object URLs created for the original and cropped previews are revoked on change/unmount.
