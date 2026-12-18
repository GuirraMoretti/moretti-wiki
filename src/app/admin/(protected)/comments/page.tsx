import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AdminBlogComment } from "@/lib/blog/engagement";
import { CommentsManager } from "@/components/admin/CommentsManager";
import {
  approveCommentAction,
  deleteCommentAction,
  unapproveCommentAction,
} from "../comment-actions";

export const dynamic = "force-dynamic";

interface RawAdminCommentRow {
  id: string;
  entry_slug: string;
  author_name: string;
  body: string;
  status: string;
  created_at: string;
}

export default async function AdminCommentsPage() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("blog_comments")
    .select("id, entry_slug, author_name, body, status, created_at")
    .order("created_at", { ascending: false })
    .limit(200);

  const initialComments: AdminBlogComment[] = (
    (data as RawAdminCommentRow[] | null) ?? []
  ).map((row) => ({
    id: row.id,
    entrySlug: row.entry_slug,
    authorName: row.author_name,
    body: row.body,
    status: row.status === "approved" ? "approved" : "pending",
    createdAt: row.created_at,
  }));

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--color-heading)]">
          Blog Comments
        </h1>
        <p className="text-sm text-[var(--color-muted)]">
          Review pending comments queued by the 3/hour auto-publish limit, or
          hide and delete published comments.
        </p>
      </header>

      {error ? (
        <div
          role="alert"
          className="border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
        >
          Could not load comments (`{error.message}`). Make sure Section 6 of{" "}
          <code className="font-mono">supabase/schema.sql</code> has been run in
          the Supabase SQL Editor.
        </div>
      ) : (
        <CommentsManager
          initialComments={initialComments}
          onApprove={approveCommentAction}
          onUnapprove={unapproveCommentAction}
          onDelete={deleteCommentAction}
        />
      )}
    </div>
  );
}
