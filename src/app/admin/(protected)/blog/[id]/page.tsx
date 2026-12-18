import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { mapEntryRow } from "@/lib/supabase/mappers";
import { BlogStudioEditor } from "@/components/admin/BlogStudioEditor";

export const dynamic = "force-dynamic";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function AdminEditBlogPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!UUID_RE.test(id)) {
    notFound();
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("entries")
    .select("*")
    .eq("id", id)
    .eq("type", "note")
    .maybeSingle();

  if (error || !data) {
    notFound();
  }

  return <BlogStudioEditor initialPost={mapEntryRow(data)} />;
}
