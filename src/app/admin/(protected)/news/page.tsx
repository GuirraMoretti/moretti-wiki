import { createSupabaseServerClient } from "@/lib/supabase/server";
import { mapNewsRow } from "@/lib/supabase/mappers";
import { NewsManager } from "@/components/admin/NewsManager";

export const dynamic = "force-dynamic";

export default async function AdminNewsPage() {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("news")
    .select("*")
    .order("date", { ascending: false });

  const items = (data ?? []).map(mapNewsRow);
  return <NewsManager items={items} />;
}
