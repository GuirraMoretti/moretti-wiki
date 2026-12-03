import { createSupabaseServerClient } from "@/lib/supabase/server";
import { mapNoteRow } from "@/lib/supabase/mappers";
import { NotesManager } from "@/components/admin/NotesManager";

export const dynamic = "force-dynamic";

export default async function AdminNotesPage() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("notes")
    .select("*")
    .order("date", { ascending: false });

  const items = (data ?? []).map(mapNoteRow);
  return <NotesManager items={items} />;
}
