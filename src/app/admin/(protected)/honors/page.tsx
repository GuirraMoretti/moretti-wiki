import { createSupabaseServerClient } from "@/lib/supabase/server";
import { mapHonorRow } from "@/lib/supabase/mappers";
import { HonorsManager } from "@/components/admin/HonorsManager";

export const dynamic = "force-dynamic";

export default async function AdminHonorsPage() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("honors")
    .select("*")
    .order("display_order", { ascending: true });

  const items = (data ?? []).map(mapHonorRow);
  return <HonorsManager items={items} />;
}
