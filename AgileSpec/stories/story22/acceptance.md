# Story 22 — Acceptance Criteria

## Story
As the site owner, I want a protected, English-only `/admin/signature` email signature generator (`Classic` / `Compact` layouts, live inbox-style preview, one-click rich copy for Gmail) using a single studio photo stored in Supabase Storage — also used as the site icon — so I can install a consistent academic signature on my `@alu.ufc.br` Gmail account without publishing anything else.

## Normal Cases

### 1. Signature Assets in Supabase Storage (not in Git)
- Only two files are published, in the public `site-assets` bucket under `signature/`:
  - `signature/photo.jpg` — `photo-b-studio-square.jpg` (400×400, light studio background)
  - `signature/orcid-id.png` — ORCID iD icon (32×32), needed by the signature's ORCID link
- No other photo variant (navy, forest, sand, teal, original, cut-out) is uploaded, committed, or served. No `public/signature/` folder exists in the repository.
- `GET https://www.guimoretti.tech/api/assets/signature/photo.jpg` and `.../orcid-id.png` respond `200` with an image `Content-Type` and no redirect.

### 2. Site Icon
- The public site (`/[locale]/*`), the admin, and `/favicon.ico` use `/api/assets/signature/photo.jpg` as icon/shortcut/apple icon.
- The landing-page headshot and `/api/headshot` are unchanged.

### 3. Protected Generator Page (`/admin/signature`)
- Opens only for an authorized admin session (same gate as every `/admin` page); inherits `noindex, nofollow`.
- Reachable only from a **Signature** item in the admin sidebar; never linked from public pages, sitemap, or public navigation.
- All UI copy is in English.

### 4. Controls
- **Layout:** two options, `Classic` and `Compact`. Changing it updates the preview and the generated HTML immediately.
- **Content:** only the fields the selected layout uses are shown — Classic: name, research line, education, website link + text, ORCID link + text; Compact: name, its own research line, website link + text, ORCID link + text. Accent color (picker + hex input) is shown for both. Every keystroke updates preview, `<pre>`, and copies immediately.
- Defaults are the values in section 8 and accent `#2b3a4a`; **Reset to defaults** restores them (disabled when nothing changed).
- **Photo:** shows the current photo and an **Upload new photo** action: choose a JPEG/PNG → square crop (pan + zoom, round preview) → upload replaces `signature/photo.jpg` in Storage. The signature URL never changes, so signatures already in Gmail and the site icon show the new photo (after caches refresh, a few minutes).

### 5. Preview
- Shows the signature inside an email mock: white background, sender, subject, `Dear Professor, … Best regards,`, then the signature.
- The preview renders exactly the HTML string that is copied and shown in `<pre>`.

### 6. Copy Actions
- **Copy formatted signature:** one `ClipboardItem` with `text/html` + `text/plain` via `navigator.clipboard.write`, then a success status.
- **Copy HTML:** raw HTML via `navigator.clipboard.writeText`, then a success status.
- The generated HTML is shown in a `<pre>` below the preview.

### 7. Generated HTML Rules
- `<table cellpadding="0" cellspacing="0" border="0">` layout, inline styles only, `font-family:Arial,Helvetica,sans-serif`.
- No `class=`, no `<style>`, no flex/grid, no `var(--`.
- Every `src`/`href` is absolute; images use `https://www.guimoretti.tech/api/assets/signature/...` in every environment.
- Every `<img>` has `width`/`height` attributes and matching style values, `border:0`, and `alt`.
- Output matches the templates in `design.md`.

### 8. Signature Data
- Name `Guilherme Lima Moretti`; research line `Research interests: Software Product Management · Product Operations` (Classic) / `Research: Software Product Management · Product Operations` (Compact); education `B.S. in Information Systems · Federal University of Ceará (UFC)` (Classic only); site `https://www.guimoretti.tech/en/research` shown as `guimoretti.tech/en/research`; ORCID `https://orcid.org/0009-0008-5660-810X` shown as `ORCID 0009-0008-5660-810X`.

### 9. Remembered Choice
- Layout and edited content are saved to `localStorage` (this browser only; nothing is sent to the server) and restored on the next visit.

## Edge Cases
- **Unauthenticated / unauthorized:** `/admin/signature` redirects to `/admin/login` (or `?error=unauthorized`).
- **Proxy allowlist:** `/api/assets/signature/<file>` is served; other unknown folders and traversal attempts (`..`, encoded separators) still return `404`.
- **No / broken `localStorage`:** unavailable storage or an unknown stored value falls back to `Classic` without errors.
- **Rich clipboard unsupported or denied:** the page selects the rendered signature in the preview with `Range`/`Selection` and shows "Press Ctrl+C to copy".
- **`writeText` fails:** inline error; HTML stays visible and selectable in `<pre>`.
- **Text escaping:** every text value and attribute is HTML-escaped (`& < > " '`), so typed markup shows as text.
- **Blank fields:** a blank optional line or link is omitted (in Compact, the `|` separator only appears between two links); a blank name falls back to the default name.
- **Invalid link:** a link that is not an absolute `https:` URL (`http:`, `javascript:`, malformed) is flagged on the field and left out of the HTML until fixed.
- **Invalid color:** a value that is not `#rrggbb` is flagged and the default accent is used.
- **Stored content:** unknown keys or non-string values in `localStorage` are ignored; fields are capped at 200 characters.
- **Photo upload:** only an authorized admin can upload (server re-checks the session); non-JPEG/PNG files are rejected before cropping and again on the server (`<= 5 MB`); a failed upload shows the server error and keeps the current photo.
- **Assets not uploaded yet:** preview and favicon show a broken image until the two files exist in Storage and the proxy change is deployed; the page itself still works.
