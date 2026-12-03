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

  const tables = [
    { table: "honors", label: "Honors", href: "/admin/honors" },
    { table: "news", label: "News", href: "/admin/news" },
    { table: "publications", label: "Research", href: "/admin/research" },
    { table: "projects", label: "Projects", href: "/admin/projects" },
    { table: "notes", label: "Notes", href: "/admin/notes" },
    { table: "experiences", label: "Experience", href: "/admin/profile" },
  ] as const;

  let firstError: string | null = null;

  const results = await Promise.all(
    tables.map(async ({ table, label, href }) => {
      const [totalRes, pubRes] = await Promise.all([
        supabase.from(table).select("*", { count: "exact", head: true }),
        supabase
          .from(table)
          .select("*", { count: "exact", head: true })
          .eq("published", true),
      ]);

      if (totalRes.error && !firstError) {
        firstError = `${table}: ${totalRes.error.message}`;
      }

      return {
        label,
        href,
        total: totalRes.count ?? 0,
        published: pubRes.count ?? 0,
      };
    })
  );

  return { collections: results, dbError: firstError };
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
          Live content counts from your Supabase PostgreSQL database.
        </p>
      </header>

      {dbError && (
        <div
          role="alert"
          className="border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
        >
          <p className="font-semibold">
            Database migrations have not been applied yet (or RLS blocked the
            query).
          </p>
          <p className="mt-1 font-mono text-xs">{dbError}</p>
          <p className="mt-2 text-xs">
            Run the SQL files in{" "}
            <code className="font-mono">supabase/migrations/</code> in your
            Supabase SQL Editor (or via{" "}
            <code className="font-mono">supabase db push</code>) to create and
            seed the tables.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
