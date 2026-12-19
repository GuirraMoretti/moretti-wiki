# Story 22 — Design

## 1. Zero Schema Changes, Zero New Dependencies
- No `tables.md`: no Supabase table or policy changes. Reuses the existing public `site-assets` bucket and admin-only write policies.
- No new npm packages.

## 2. Signature Assets (Supabase Storage)
- `signature/photo.jpg` is uploaded from `/admin/signature` (see §6); `signature/orcid-id.png` is uploaded once from the Supabase dashboard. Nothing is committed to Git; no `public/` folder.
- **Upload action (`src/app/admin/(protected)/signature-actions.ts`):** `uploadSignaturePhotoAction(formData)` → `requireAdminSupabase()` (fail-closed), `validateUploadFile(file, "image")` + `SIGNATURE_PHOTO_ALLOWED_TYPES` (JPEG/PNG), `upload(SIGNATURE_PHOTO_OBJECT_PATH, bytes, { upsert: true, contentType, cacheControl: "300" })`, then `revalidatePath("/", "layout")` + `revalidatePath("/admin", "layout")`. Returns `{ ok, message, uploadedAt }` or `{ ok: false, error }`. The fixed path keeps every pasted signature valid.
- `src/lib/supabase/assets.ts`: add `"signature"` to `ALLOWED_ASSET_FOLDERS` so `/api/assets/signature/*` is proxied with the existing fail-closed validation, MIME allowlist, and CSP headers.
- `src/middleware.ts` needs no change (matcher is `/admin/:path*` only; `/api/assets` is never redirected).

## 3. Site Icon
- `SITE_ICON_PATH = "/api/assets/signature/photo.jpg"` exported from `src/lib/seo.ts` (shared by public + admin layouts).
- `src/app/[locale]/layout.tsx` and `src/app/admin/layout.tsx`: `icons.icon/shortcut/apple` use `SITE_ICON_PATH` (removing the headshot-based icon and the unused SVG fallback).
- `next.config.ts`: `/favicon.ico` rewrite destination becomes `SITE_ICON_PATH`.
- Open Graph / JSON-LD images and the landing headshot keep using `/api/headshot`.

## 4. Pure Signature Module (`src/lib/admin/email-signature.ts`)
- Content is editable in the page and kept in `localStorage` only (not `site_profile`): nothing of the signature is stored server-side or exposed publicly. `DEFAULT_SIGNATURE_DATA` holds the defaults.
- `SignatureData` = `name, researchClassic, researchCompact, education, siteUrl, siteLabel, orcidUrl, orcidLabel, accent`.
- `resolveSignatureData(draft)` → `{ data, errors }`: trims and caps text (200 chars), keeps links only when `toHttpsUrl()` accepts them (absolute `https:`), validates `accent` against `#rrggbb`, falls back to the default name/accent. Builders always resolve first, so preview, copy, and `<pre>` share the same safe values.
- Exports:
  - `SIGNATURE_ASSET_BASE = "https://www.guimoretti.tech/api/assets/signature"` (constant; never `window.location.origin`).
  - `SIGNATURE_PHOTO_URL`, `SIGNATURE_ORCID_ICON_URL`, `SIGNATURE_ACCENT = "#2b3a4a"`, `SIGNATURE_PROFILE`.
  - `SIGNATURE_LAYOUTS = [{ id: "classic", label: "Classic" }, { id: "compact", label: "Compact" }]`, `SignatureLayout`, `DEFAULT_SIGNATURE_LAYOUT = "classic"`.
  - `escapeHtml(value)`; `buildSignature({ layout }): string`; `buildSignaturePlainText({ layout }): string`; `buildPreviewDocument(html): string`.
  - `buildSignature({ layout, data? })` / `buildSignaturePlainText({ layout, data? })` default to `DEFAULT_SIGNATURE_DATA`; blank optional lines and links are omitted.
  - `parseSignatureLayout(raw)`, `parseSignatureData(raw)`, `readSignatureState()`, `writeSignatureState({ layout, data })` (storage key `signature-generator:v1`, `try/catch`, same pattern as `blog-studio.ts`).
- Plain text: Classic = name / research / education / site URL / `ORCID: <url>`; Compact = name / research / `<site URL> | ORCID: <url>`.

### Templates (shown with default content; `{a}` = accent, default `#2b3a4a`, `{img}` = `SIGNATURE_PHOTO_URL`, `{orcid}` = `SIGNATURE_ORCID_ICON_URL`; lines joined with `\n`)

**Classic**
```html
<table cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.5;color:#444444;">
<tr>
<td style="padding-right:16px;vertical-align:middle;"><img src="{img}" width="92" height="92" alt="Guilherme Lima Moretti" style="display:block;width:92px;height:92px;border:0;border-radius:50%;"></td>
<td style="border-left:2px solid {a};padding-left:16px;vertical-align:middle;">
<div style="font-size:17px;font-weight:bold;color:{a};">Guilherme Lima Moretti</div>
<div>Research interests: Software Product Management · Product Operations</div>
<div>B.S. in Information Systems · Federal University of Ceará (UFC)</div>
<div style="padding-top:6px;"><a href="https://www.guimoretti.tech/en/research" style="color:{a};text-decoration:none;font-weight:bold;">guimoretti.tech/en/research</a></div>
<div><a href="https://orcid.org/0009-0008-5660-810X" style="color:#555555;text-decoration:none;"><img src="{orcid}" width="14" height="14" alt="ORCID" style="width:14px;height:14px;vertical-align:-3px;border:0;"> ORCID 0009-0008-5660-810X</a></div>
</td>
</tr>
</table>
```

**Compact**
```html
<table cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.5;color:#555555;">
<tr>
<td style="padding-right:12px;vertical-align:middle;"><img src="{img}" width="60" height="60" alt="Guilherme Lima Moretti" style="display:block;width:60px;height:60px;border:0;border-radius:50%;"></td>
<td style="vertical-align:middle;">
<div style="font-size:15px;font-weight:bold;color:#222222;">Guilherme Lima Moretti</div>
<div>Research: Software Product Management · Product Operations</div>
<div><a href="https://www.guimoretti.tech/en/research" style="color:{a};text-decoration:none;font-weight:bold;">guimoretti.tech/en/research</a> <span style="color:{a};">&nbsp;|&nbsp;</span> <a href="https://orcid.org/0009-0008-5660-810X" style="color:#555555;text-decoration:none;"><img src="{orcid}" width="13" height="13" alt="ORCID" style="width:13px;height:13px;vertical-align:-3px;border:0;"> ORCID 0009-0008-5660-810X</a></div>
</td>
</tr>
</table>
```

## 5. Route & Navigation
- `src/app/admin/(protected)/signature/page.tsx`: Server Component under `(protected)` (inherits `ProtectedAdminLayout` + middleware + admin `noindex`), `metadata.title = "Email Signature"`, renders `<EmailSignatureGenerator />`.
- `AdminShell.tsx`: add `{ label: "Signature", href: "/admin/signature" }` after `Comments`.

## 6. Client Component (`src/components/admin/EmailSignatureGenerator.tsx`)
- `layout` state starts at `DEFAULT_SIGNATURE_LAYOUT` (SSR-safe); a mount effect restores it from storage; changes are written back.
- `html`/`plain` are derived with `buildSignature` / `buildSignaturePlainText` and feed preview, copy, and `<pre>`.
- Preview is a sandboxed `<iframe sandbox="allow-same-origin" srcDoc={buildPreviewDocument(html)}>` (no scripts) so Tailwind preflight cannot distort the email HTML.
- Copy formatted: `clipboard.write([new ClipboardItem({ "text/html": Blob, "text/plain": Blob })])`; on missing API or rejection, select `#signature` inside the iframe document via `Range`/`Selection` and show "Press Ctrl+C to copy".
- Copy HTML: `clipboard.writeText(html)`; inline error on failure. Status in an `aria-live="polite"` region.

## 7. Testing Strategy
- `src/lib/admin/email-signature.test.ts`: exact template output per layout; rules check (no `class=`/`<style`/flex/grid/`var(--`, absolute `src`/`href`, `<img>` with `width`/`height`/`alt`/`border:0`); `escapeHtml`; plain text; `buildPreviewDocument`; `parseSignatureLayout` defaults.
- `src/lib/supabase/assets.test.ts`: `signature/` paths accepted; traversal still rejected.
- `src/components/admin/EmailSignatureGenerator.test.tsx`: layout switch updates `<pre>`/`srcDoc`; restore from and survive a throwing `localStorage`; `clipboard.write` payload; fallback message; `writeText` payload.
- Gate: `npm test && npm run typecheck && npm run lint && npm run build`, a screenshot of `/admin/signature`, and the diff shown before any commit (no push without an explicit request).
