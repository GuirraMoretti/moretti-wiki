import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

interface CollectionSummary {
  label: string;
  href: string;
  total: number;
  published: number;
}

async function getCollectionCounts(): Promise<{
  collections: CollectionSummary[];
  dbError: string | null;
}> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("entries")
    .select("type, published, show_in_news");

  if (error) {
    return {
      collections: [],
      dbError: `entries: ${error.message}`,
    };
  }

  const rows = data ?? [];
  const countBy = (predicate: (row: (typeof rows)[number]) => boolean) => {
    const matched = rows.filter(predicate);
    return {
      total: matched.length,
      published: matched.filter((r) => r.published).length,
    };
  };

  const collections: CollectionSummary[] = [
    {
      label: "All Feed Entries",
      href: "/admin/feed",
      ...countBy(() => true),
    },
    {
      label: "Recent News",
      href: "/admin/feed",
      ...countBy((r) => Boolean(r.show_in_news)),
    },
    {
      label: "Milestones & Posts",
      href: "/admin/feed?type=milestone",
      ...countBy((r) => r.type === "milestone" || r.type === "post"),
    },
    {
      label: "Research",
      href: "/admin/feed?type=research",
      ...countBy((r) => r.type === "research"),
    },
    {
      label: "Projects",
      href: "/admin/feed?type=project",
      ...countBy((r) => r.type === "project"),
    },
    {
      label: "Notes",
      href: "/admin/feed?type=note",
      ...countBy((r) => r.type === "note"),
    },
    {
      label: "Honors",
      href: "/admin/feed?type=honor",
      ...countBy((r) => r.type === "honor"),
    },
    {
      label: "Certifications",
      href: "/admin/feed?type=certification",
      ...countBy((r) => r.type === "certification"),
    },
  ];

  return { collections, dbError: null };
}

export default async function AdminOverviewPage() {
  const { collections, dbError } = await getCollectionCounts();

  return (
    <div className="space-y-8">
      <header className="border-b-2 border-[var(--color-border)] pb-4">
        <h1 className="text-2xl font-extrabold text-[var(--color-heading)]">
          Dashboard Overview
        </h1>
        <p className="mt-1 text-sm text-[var(--color-muted)]">
          Live content counts from your unified Supabase feed.
        </p>
      </header>

      {dbError && (
        <div
          role="alert"
          className="border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
        >
          <p className="font-semibold">
            Database migration required for the unified feed table.
          </p>
          <p className="mt-1 font-mono text-xs">{dbError}</p>
          <p className="mt-2 text-xs">
            Run{" "}
            <code className="font-mono">
              supabase/migrations/20261203000003_unified_entries.sql
            </code>{" "}
            in your Supabase SQL Editor to create and migrate{" "}
            <code className="font-mono">public.entries</code>.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {collections.map((col) => (
          <Link
            key={col.label}
            href={col.href}
            className="group flex flex-col justify-between border border-[var(--color-border)] bg-white p-5 transition-all hover:border-slate-300 hover:shadow-[var(--shadow-card-hover)]"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
                {col.label}
              </p>
              <p className="mt-2 font-mono text-3xl font-bold text-[var(--color-heading)]">
                {col.total}
              </p>
              <p className="mt-1 text-xs text-[var(--color-muted)]">
                {col.published} published
              </p>
            </div>

            <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] group-hover:underline">
              <span>Manage</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
