import { createSupabaseServerClient } from "@/lib/supabase/server";
import { mapEntryRow } from "@/lib/supabase/mappers";
import { isValidEntryType } from "@/lib/admin/entry-payload";
import { FeedManager } from "@/components/admin/FeedManager";
import type { EntryType } from "@/lib/content/types";

export const dynamic = "force-dynamic";

export default async function AdminFeedPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { type } = await searchParams;
  const initialFilter: EntryType | "all" =
    type && isValidEntryType(type) ? type : "all";

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("entries")
    .select("*")
    .order("date", { ascending: false })
    .order("display_order", { ascending: true });

  const entries = (data ?? []).map(mapEntryRow);

  return (
    <div className="space-y-4">
      {error && (
        <div
          role="alert"
          className="border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
        >
          <p className="font-semibold">
            The unified <code className="font-mono">public.entries</code> table
            is not ready yet.
          </p>
          <p className="mt-1 font-mono text-xs">{error.message}</p>
          <p className="mt-1 text-xs">
            Run{" "}
            <code className="font-mono">
              supabase/migrations/20261203000003_unified_entries.sql
            </code>{" "}
            in your Supabase SQL Editor to create and migrate your entries.
          </p>
        </div>
      )}

      <FeedManager initialItems={entries} initialFilter={initialFilter} />
    </div>
  );
}
