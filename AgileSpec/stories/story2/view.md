# Story 2 — View

## Overall Rhythm & Aesthetic (Consistent with `ui.md`)
- Wide, breathable `1200px` layout (`SiteShell`), sharp `0px` corners throughout, generous vertical spacing between sections (`space-y-14`).
- Light-only editorial palette (`#ffffff` background, `#f8fafc` subtle surface, `#e8e8e8` hairline borders, `#0f766e` deep teal accent, `#e6f4f1` callout tint).

## Section-by-Section Layout

### 1. Intro & Availability Callout (`LandingIntro`)
- **Desktop (`>= 768px`):** Two-column horizontal layout — sharp square headshot (`180px × 180px`, or crisp `#f8fafc` bordered `GM` monogram block when no photo is set) on the left with generous gap (`gap-8`), bio + availability callout filling the right column.
- **Mobile (`< 768px`):** Headshot/monogram (`120px × 120px`) stacked cleanly above the bio and callout.
- **Bio:** Crisp `16px–17px` body copy (`leading-relaxed`) highlighting both **Product Ops / AI Builder** and **Research** with inline `More about me →` link in `#0f766e`.
- **Availability Callout:** Sharp-cornered `#e6f4f1` block (`p-5`, `mt-5`) with clear dark-slate text and underlined `#0f766e` email link.

### 2. Section Shell (`SectionHeader`)
- Flex row (`items-baseline justify-between`) with `border-b-2 border-[var(--color-border)] pb-2.5 mb-6`.
- Section title (`text-2xl font-bold text-[var(--color-heading)]`) on left; clean `View all` link (`text-sm font-medium text-[var(--color-primary)] hover:underline`) on right.

### 3. Select Honors (`HonorsList`)
- Clean unboxed vertical list with hairline `divide-y divide-[var(--color-border)]`.
- Each row: crisp teal square bullet/icon (`Award` from `lucide-react`) on left, bold title + muted one-line note in center, tabular right-aligned year (`font-mono text-sm text-[var(--color-muted)]`).

### 4. Recent News (`NewsList`)
- Vertical stack (`space-y-4`) of sharp-bordered (`border border-[var(--color-border)] bg-white p-5`) editorial cards with subtle hover elevation (`hover:border-slate-300 hover:shadow-[var(--shadow-card-hover)] transition`).
- Left metadata column (`w-24` date) on desktop + title and summary on right; stacks on mobile.

### 5. Research & Publications (`ResearchList`)
- Vertical stack (`space-y-4`) of sharp-bordered cards showing venue + year eyebrow (`text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]`), bold paper title, concise summary, and clean inline link (`DOI` / `Repository` with external-link icon).

### 6. Featured Projects (`ProjectsList`)
- 2-column responsive grid on desktop (`grid-cols-1 md:grid-cols-2 gap-5`), single column on mobile.
- Each card: sharp `border border-[var(--color-border)] bg-white p-6`, uppercase category eyebrow, bold project title, concise impact summary, bottom row of sharp-edged tech tags (`bg-[var(--color-surface)] border border-[var(--color-border)] px-2 py-0.5 text-xs`), and optional external link.
