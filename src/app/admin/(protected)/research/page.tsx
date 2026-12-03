import { createSupabaseServerClient } from "@/lib/supabase/server";
import { mapPublicationRow } from "@/lib/supabase/mappers";
import { ResearchManager } from "@/components/admin/ResearchManager";

export const dynamic = "force-dynamic";

export default async function AdminResearchPage() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("publications")
    .select("*")
    .order("display_order", { ascending: true });

  const items = (data ?? []).map(mapPublicationRow);
  return <ResearchManager items={items} />;
}
