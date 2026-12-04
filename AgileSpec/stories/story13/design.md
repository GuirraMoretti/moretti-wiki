# Story 13 — Design

## 1. Pure Draft-to-Entry Builder (`src/lib/admin/preview-entry.ts`)
- Add a pure, testable helper `buildPreviewEntry(formData: FormData, previewImageUrl: string | null): UnifiedEntry`:
  - Reuses the same field parsing logic as `buildEntryPayload` (`parseLocalizedField`, `parseTechStack`, `slugify`, `isValidEntryType`), but never rejects blank titles—substituting `{ en: "Untitled Entry" }` when `title.en` is empty so live preview works from the first keystroke.
  - Preserves `blob:` / `data:` object URLs in `imageUrl` so newly selected/cropped local images render immediately without touching Supabase Storage.
  - Returns a standard `UnifiedEntry` that feeds directly into existing pure projection mappers (`entryToNewsItem`, `entryToProject`, `entryToPublication`, `entryToHonor`, `entryToNote`) from `src/lib/supabase/mappers.ts`.

## 2. Live Image Preview Hook in `ThumbnailField`
- Add an optional callback prop `onPreviewChange?: (previewUrl: string | null) => void` to `src/components/admin/ThumbnailField.tsx`.
- Trigger `onPreviewChange(activePreviewUrl)` inside a `useEffect` whenever `activePreviewUrl` changes (file dropped, cropped, cleared, or "Remove current photo" toggled) — zero breaking changes for existing `ThumbnailField` callers (`ProfileEditorForm`, etc.).

## 3. Live Preview Component (`src/components/admin/EntryLivePreview.tsx`)
- Props: `entry: UnifiedEntry`, `defaultView?: PreviewViewMode`.
- Supports:
  - **View tabs:** Dynamically derived from `entry.type` and `entry.showInNews`:
    - Primary view: `"project"` (`Project Card`), `"research"` (`Research Card`), `"honor"` (`Honor Row`), `"note"` (`Note Row`), or `"news"` (`Recent News`) for `milestone`/`post`/`certification`.
    - Secondary view: `"news"` (`Recent News`) whenever `entry.showInNews === true` and primary view is not already `"news"`.
  - **Locale tabs (`EN | PT | ES`):** Local state defaulting to `"en"`, calling `getDictionary(previewLocale)`.
  - **Safe rendering:** Wraps the rendered public component (`ProjectsList`, `ResearchList`, `HonorsList`, `NewsList`, or a Note row matching `/[locale]/notes`) inside a `pointer-events-none select-none` preview frame with `showHeader={false}` (or compact preview header) so clicking cannot navigate away from the form.
  - **Status pill:** Shows `Draft` if `!entry.published`, and a subtle notice if `entry.type` is `milestone`/`post`/`certification` with `!entry.showInNews`.

## 4. Composer Integration in `FeedManager.tsx`
- Attach `formRef = useRef<HTMLFormElement>(null)` to the composer `<form>`.
- Maintain `previewOpen` (default `true`), `previewImageUrl`, and `previewEntry` state.
- Sync `previewEntry` via `syncPreview()` on `<form onInput={syncPreview} onChange={syncPreview}>`, when `selectedType` changes, when `editing` opens, and when `ThumbnailField` calls `onPreviewChange`.
- Render the **Show Preview / Hide Preview** toggle in the composer header and place `EntryLivePreview` right below (or beside on wide screens) the form fields without altering `handleSave` or `saveEntryAction`.

## 5. Testing Strategy
- Unit tests (`src/lib/admin/preview-entry.test.ts`):
  - Builds valid `UnifiedEntry` for all 7 types (`milestone`, `post`, `research`, `project`, `note`, `honor`, `certification`).
  - Falls back to `"Untitled Entry"` when `title_en` is empty and preserves local `blob:` preview URLs.
- Component tests (`src/components/admin/FeedManager.test.tsx` + `src/components/admin/EntryLivePreview.test.tsx`):
  - Typing into `Title (EN)` and `Summary (EN)` updates the live preview text in real time.
  - Switching `Entry Type` to `Project` renders the Project card preview, and toggling between `Project Card` and `Recent News` switches views when `Show in Recent News` is checked.
  - Switching `EN | PT | ES` in the preview renders Portuguese/Spanish text with EN fallback.
  - Toggling `Hide Preview` / `Show Preview` collapses and restores the preview panel.
- Verification gate: `npm test && npm run typecheck && npm run lint && npm run build`.
