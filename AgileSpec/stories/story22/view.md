# Story 22 — View Changes

## 1. Admin Sidebar (`AdminShell`)
- New **Signature** item after **Comments**, same active-state styling.

## 2. `/admin/signature` (`EmailSignatureGenerator`)
English-only, following the admin conventions in `AgileSpec/project/ui.md` (light-only, sharp `0px` radius, `#0f766e` accent, hairline `#e8e8e8` borders). Single column on mobile; two columns on `lg+` (controls ~`340px` left, preview right).

1. **Header:** `Email Signature` + subtitle `Generate the Gmail signature for your @alu.ufc.br account.`
2. **Layout:** segmented control `Classic | Compact` (`role="radiogroup"`, selected = teal fill, white text).
3. **Photo:** `64px` round current photo (`/api/assets/signature/photo.jpg?v=<uploadedAt>`) + bordered `Upload new photo` button (`Uploading…` while busy) + hint `JPEG or PNG, cropped square. Also used as the site icon.` Choosing a file opens `ImageCropModal` (1:1, round preview).
4. **Actions:** primary `Copy formatted signature` (teal fill) and secondary bordered `Copy HTML`, `min-h-[44px]`; `aria-live` status line (`Signature copied.`, `HTML copied.`, `Press Ctrl+C to copy.`, or an error).
5. **Content:** heading with a small `Reset to defaults` text button, helper line (`Saved in this browser only. Leave a line blank to hide it.`), then stacked labeled inputs for the selected layout only (Classic: `Name`, `Research line`, `Education`, `Website link`, `Website text`, `ORCID link`, `ORCID text`; Compact: same without `Education`, with the Compact research line) and `Accent color` (native color picker + `#rrggbb` text input). Invalid fields get a red border and an inline message (`aria-invalid` + `aria-describedby`).
6. **Preview** (right): hairline-bordered card holding the sandboxed iframe email mock (white, Arial; `From`, `Subject`, `Dear Professor,` / `…` / `Best regards,`, signature).
7. **Generated HTML** (below the preview): `<pre>` `font-mono text-xs whitespace-pre-wrap break-all max-h-80 overflow-auto` on `--color-surface`.

## 3. Site Icon
- Browser tab icon on public and admin pages becomes the studio signature photo. No visible layout changes on public pages.
