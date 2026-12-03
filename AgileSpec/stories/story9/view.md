# Story 9 — View

## Landing Page Headshot (`LandingIntro.tsx`)
- Adds `rounded-xl` (`12px` border radius, matching `matheus.wiki`'s `.landing-headshot`) to the home portrait photo and placeholder box, keeping the rest of the site's cards and controls sharp (`0px`).

## Admin Photo Crop Modal (`ImageCropModal.tsx`)
- Sharp editorial modal (`max-w-lg border border-[var(--color-border)] bg-white p-6`) over a `bg-black/60` backdrop.
- Centered interactive crop viewport (`cursor-grab active:cursor-grabbing`, `touch-none select-none`) showing the framed portrait/thumbnail with subtle border + optional `rounded-xl` preview mask for the headshot.
- Below the viewport: clean **Zoom** slider (`1.0×` – `3.0×`), **Reset** button, **Cancel** button, and deep-teal **Apply Crop** primary button.
