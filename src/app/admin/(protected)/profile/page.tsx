import { createSupabaseServerClient } from "@/lib/supabase/server";
import { mapProfileRow } from "@/lib/supabase/mappers";
import { EMPTY_PROFILE } from "@/lib/content/types";
import { saveProfileAction } from "../crud-actions";
import { ProfileEditorForm } from "@/components/admin/ProfileEditorForm";

export const dynamic = "force-dynamic";

export default async function AdminProfilePage() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("site_profile")
    .select("*")
    .eq("id", "main")
    .maybeSingle();

  const profile = data ? mapProfileRow(data) : EMPTY_PROFILE;

  return (
    <div className="space-y-6">
      <header className="border-b-2 border-[var(--color-border)] pb-4">
        <h1 className="text-2xl font-extrabold text-[var(--color-heading)]">
          Profile & Media
        </h1>
        <p className="mt-1 text-sm text-[var(--color-muted)]">
          Edit your bio, availability callout, headshot photo, and downloadable
          CV PDF.
        </p>
      </header>

      <ProfileEditorForm profile={profile} action={saveProfileAction} />
    </div>
  );
}
