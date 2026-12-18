import { createSupabaseServerClient } from "@/lib/supabase/server";
import { mapEntryRow } from "@/lib/supabase/mappers";
import { BlogStudioIndex } from "@/components/admin/BlogStudioIndex";

export const dynamic = "force-dynamic";

export default async function AdminBlogPage() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("entries")
    .select("*")
    .eq("type", "note")
    .order("updated_at", { ascending: false })
    .order("created_at", { ascending: false });

  const posts = (data ?? []).map(mapEntryRow);

  return (
    <div className="space-y-4">
      {error && (
        <div
          role="alert"
          className="border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
        >
          <p className="font-semibold">Could not load blog posts.</p>
          <p className="mt-1 font-mono text-xs">{error.message}</p>
        </div>
      )}

      <BlogStudioIndex initialPosts={posts} />
    </div>
  );
}
