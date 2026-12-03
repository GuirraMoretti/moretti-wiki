import { createSupabaseServerClient } from "@/lib/supabase/server";
import { mapProjectRow } from "@/lib/supabase/mappers";
import { ProjectsManager } from "@/components/admin/ProjectsManager";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("projects")
    .select("*")
    .order("display_order", { ascending: true });

  const items = (data ?? []).map(mapProjectRow);
  return <ProjectsManager items={items} />;
}
