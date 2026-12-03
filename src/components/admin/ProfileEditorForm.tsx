"use client";

import { useActionState } from "react";
import type { SiteProfile } from "@/lib/content/types";
import type { CrudActionResult } from "@/app/admin/(protected)/crud-actions";
import { LocalizedField } from "./LocalizedField";

interface ProfileEditorFormProps {
  profile: SiteProfile;
  action: (
    prev: CrudActionResult,
    formData: FormData
  ) => Promise<CrudActionResult>;
}

export function ProfileEditorForm({ profile, action }: ProfileEditorFormProps) {
  const [state, formAction, isPending] = useActionState(action, {
    ok: false,
  });

  return (
    <form action={formAction} className="space-y-8">
      <input
        type="hidden"
        name="current_headshot_url"
        value={profile.headshotUrl ?? ""}
      />
      <input
        type="hidden"
        name="current_cv_pdf_url"
        value={profile.cvPdfUrl ?? ""}
      />

      {state.error && (
        <div
          role="alert"
          className="border border-red-300 bg-red-50 p-3.5 text-sm text-red-800"
        >
          {state.error}
        </div>
      )}

      {state.ok && state.message && (
        <div
          role="status"
          className="border border-teal-300 bg-[var(--color-primary-tint)] p-3.5 text-sm font-medium text-[var(--color-primary)]"
        >
          {state.message}
        </div>
      )}

      {/* Media Uploads */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="space-y-3 border border-[var(--color-border)] bg-white p-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--color-primary)]">
            Headshot Photo (Max 5 MB)
          </h2>
          {profile.headshotUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={profile.headshotUrl}
              alt={profile.fullName}
              className="h-28 w-28 border border-[var(--color-border)] object-cover"
            />
          ) : (
            <div className="flex h-28 w-28 items-center justify-center border border-dashed border-slate-300 bg-[var(--color-surface)] text-xs font-semibold text-slate-400">
              No photo
            </div>
          )}
          <input
            type="file"
            name="headshot_file"
            accept="image/*"
            aria-label="Upload headshot photo"
            className="block w-full text-xs text-slate-600 file:mr-3 file:border file:border-slate-300 file:bg-[var(--color-surface)] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[var(--color-heading)]"
          />
        </div>

        <div className="space-y-3 border border-[var(--color-border)] bg-white p-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--color-primary)]">
            CV PDF (Max 10 MB)
          </h2>
          {profile.cvPdfUrl ? (
            <a
              href={profile.cvPdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block text-sm font-medium text-[var(--color-primary)] underline"
            >
              View current CV PDF ↗
            </a>
          ) : (
            <p className="text-xs text-[var(--color-muted)]">
              No CV PDF uploaded yet (public /cv uses browser Print fallback).
            </p>
          )}
          <input
            type="file"
            name="cv_pdf_file"
            accept="application/pdf,.pdf"
            aria-label="Upload CV PDF"
            className="block w-full text-xs text-slate-600 file:mr-3 file:border file:border-slate-300 file:bg-[var(--color-surface)] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[var(--color-heading)]"
          />
        </div>
      </section>

      {/* Identity & Copy */}
      <section className="space-y-5 border border-[var(--color-border)] bg-white p-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label
              htmlFor="profile-full-name"
              className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-heading)]"
            >
              Full Name *
            </label>
            <input
              id="profile-full-name"
              name="full_name"
              type="text"
              required
              defaultValue={profile.fullName}
              className="mt-1.5 block w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[var(--color-heading)] focus:border-[var(--color-primary)] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="profile-email"
              className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-heading)]"
            >
              Email *
            </label>
            <input
              id="profile-email"
              name="email"
              type="email"
              required
              defaultValue={profile.email}
              className="mt-1.5 block w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[var(--color-heading)] focus:border-[var(--color-primary)] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="profile-linkedin"
              className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-heading)]"
            >
              LinkedIn URL
            </label>
            <input
              id="profile-linkedin"
              name="linkedin_url"
              type="url"
              defaultValue={profile.linkedinUrl}
              className="mt-1.5 block w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[var(--color-heading)] focus:border-[var(--color-primary)] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="profile-github"
              className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-heading)]"
            >
              GitHub URL
            </label>
            <input
              id="profile-github"
              name="github_url"
              type="url"
              defaultValue={profile.githubUrl}
              className="mt-1.5 block w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[var(--color-heading)] focus:border-[var(--color-primary)] focus:outline-none"
            />
          </div>
        </div>

        <LocalizedField
          name="headline"
          label="Headline"
          defaultValue={profile.headline}
        />

        <LocalizedField
          name="bio"
          label="Landing Page Bio"
          defaultValue={profile.bio}
          multiline
          rows={4}
        />

        <LocalizedField
          name="callout"
          label="Availability Callout"
          defaultValue={profile.callout}
          multiline
          rows={3}
        />

        <LocalizedField
          name="extended_bio"
          label="About Page Extended Bio"
          defaultValue={profile.extendedBio}
          multiline
          rows={6}
        />

        <div className="pt-2">
          <button
            type="submit"
            disabled={isPending}
            className="bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-primary-hover)] disabled:opacity-60"
          >
            {isPending ? "Saving..." : "Save Profile"}
          </button>
        </div>
      </section>
    </form>
  );
}
