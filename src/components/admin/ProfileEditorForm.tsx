"use client";

import { useActionState } from "react";
import type { SiteProfile } from "@/lib/content/types";
import type { CrudActionResult } from "@/app/admin/(protected)/crud-actions";
import { LocalizedField } from "./LocalizedField";
import { ThumbnailField } from "./ThumbnailField";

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

      {/* Media Uploads with Drag & Drop + Live Preview */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <ThumbnailField
          currentImageUrl={profile.headshotUrl}
          inputName="headshot_file"
          currentUrlInputName="current_headshot_url"
          removeInputName="remove_headshot"
          label="Upload headshot photo"
          accept="image/*"
          kind="image"
          cropAspect={{ width: 220, height: 250 }}
          autoOpenCrop={true}
          roundedPreview={true}
        />

        <ThumbnailField
          currentImageUrl={profile.cvPdfUrl}
          inputName="cv_pdf_file"
          currentUrlInputName="current_cv_pdf_url"
          removeInputName="remove_cv_pdf"
          label="Upload CV PDF"
          accept="application/pdf,.pdf"
          kind="pdf"
        />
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

        {/* Structured Data & Profiles (Person JSON-LD) */}
        <div className="space-y-4 border-t border-[var(--color-border)] pt-5">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-heading)]">
              Structured Data &amp; Profiles (Person JSON-LD)
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Used in the homepage <code>&lt;head&gt;</code> JSON-LD for Google Knowledge Panel. Validate after saving with{" "}
              <a
                href="https://search.google.com/test/rich-results"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[var(--color-primary)] underline"
              >
                Google Rich Results Test
              </a>{" "}
              and{" "}
              <a
                href="https://validator.schema.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[var(--color-primary)] underline"
              >
                Schema.org Validator
              </a>
              .
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label
                htmlFor="profile-job-title"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-heading)]"
              >
                Job Title (Schema.org)
              </label>
              <input
                id="profile-job-title"
                name="job_title"
                type="text"
                placeholder="Product Ops"
                defaultValue={profile.jobTitle ?? ""}
                className="mt-1.5 block w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[var(--color-heading)] focus:border-[var(--color-primary)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="profile-alternate-names"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-heading)]"
              >
                Alternate Name(s) (comma-separated)
              </label>
              <input
                id="profile-alternate-names"
                name="alternate_names"
                type="text"
                placeholder="Guilherme Moretti, Gui Moretti"
                defaultValue={(profile.alternateNames ?? []).join(", ")}
                className="mt-1.5 block w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[var(--color-heading)] focus:border-[var(--color-primary)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="profile-affiliations"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-heading)]"
              >
                Affiliation(s) (comma-separated)
              </label>
              <input
                id="profile-affiliations"
                name="affiliations"
                type="text"
                placeholder="ABC Evo"
                defaultValue={(profile.affiliations ?? []).join(", ")}
                className="mt-1.5 block w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[var(--color-heading)] focus:border-[var(--color-primary)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="profile-knows-about"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-heading)]"
              >
                Knows About / Topics (comma-separated)
              </label>
              <input
                id="profile-knows-about"
                name="knows_about"
                type="text"
                placeholder="Product Operations, Multi-Agent Systems, Applied AI Workflows"
                defaultValue={(profile.knowsAbout ?? []).join(", ")}
                className="mt-1.5 block w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[var(--color-heading)] focus:border-[var(--color-primary)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="profile-scholar"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-heading)]"
              >
                Google Scholar URL
              </label>
              <input
                id="profile-scholar"
                name="scholar_url"
                type="url"
                defaultValue={profile.scholarUrl ?? ""}
                className="mt-1.5 block w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[var(--color-heading)] focus:border-[var(--color-primary)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="profile-orcid"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-heading)]"
              >
                ORCID URL
              </label>
              <input
                id="profile-orcid"
                name="orcid_url"
                type="url"
                defaultValue={profile.orcidUrl ?? ""}
                className="mt-1.5 block w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[var(--color-heading)] focus:border-[var(--color-primary)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="profile-x"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-heading)]"
              >
                X (Twitter) URL
              </label>
              <input
                id="profile-x"
                name="x_url"
                type="url"
                placeholder="https://x.com/..."
                defaultValue={profile.xUrl ?? ""}
                className="mt-1.5 block w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[var(--color-heading)] focus:border-[var(--color-primary)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="profile-instagram"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-heading)]"
              >
                Instagram URL
              </label>
              <input
                id="profile-instagram"
                name="instagram_url"
                type="url"
                placeholder="https://www.instagram.com/..."
                defaultValue={profile.instagramUrl ?? ""}
                className="mt-1.5 block w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[var(--color-heading)] focus:border-[var(--color-primary)] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="profile-same-as-urls"
              className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-heading)]"
            >
              Other sameAs Profile URLs (one per line)
            </label>
            <textarea
              id="profile-same-as-urls"
              name="same_as_urls"
              rows={2}
              placeholder={"https://lattes.cnpq.br/...\nhttps://..."}
              defaultValue={(profile.sameAsUrls ?? []).join("\n")}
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
