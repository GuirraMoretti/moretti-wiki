"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isAuthorizedAdminUser } from "@/lib/supabase/auth";

export type CommentActionResult =
  | { ok: true; message: string }
  | { ok: false; error: string };

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function requireAdminSupabase() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !isAuthorizedAdminUser(user)) {
    throw new Error("Unauthorized");
  }
  return supabase;
}

function revalidateAfterModeration() {
  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");
}

export async function approveCommentAction(
  id: string
): Promise<CommentActionResult> {
  if (!UUID_RE.test(id)) {
    return { ok: false, error: "Invalid comment ID." };
  }

  const supabase = await requireAdminSupabase();
  const { data, error } = await supabase
    .from("blog_comments")
    .update({ status: "approved" })
    .eq("id", id)
    .select("id");

  if (error) {
    return { ok: false, error: error.message };
  }
  if (!data || data.length === 0) {
    return { ok: false, error: "Comment not found." };
  }

  revalidateAfterModeration();
  return { ok: true, message: "Comment approved and published." };
}

export async function unapproveCommentAction(
  id: string
): Promise<CommentActionResult> {
  if (!UUID_RE.test(id)) {
    return { ok: false, error: "Invalid comment ID." };
  }

  const supabase = await requireAdminSupabase();
  const { data, error } = await supabase
    .from("blog_comments")
    .update({ status: "pending" })
    .eq("id", id)
    .select("id");

  if (error) {
    return { ok: false, error: error.message };
  }
  if (!data || data.length === 0) {
    return { ok: false, error: "Comment not found." };
  }

  revalidateAfterModeration();
  return { ok: true, message: "Comment moved back to pending." };
}

export async function deleteCommentAction(
  id: string
): Promise<CommentActionResult> {
  if (!UUID_RE.test(id)) {
    return { ok: false, error: "Invalid comment ID." };
  }

  const supabase = await requireAdminSupabase();
  const { data, error } = await supabase
    .from("blog_comments")
    .delete()
    .eq("id", id)
    .select("id");

  if (error) {
    return { ok: false, error: error.message };
  }
  if (!data || data.length === 0) {
    return { ok: false, error: "Comment not found." };
  }

  revalidateAfterModeration();
  return { ok: true, message: "Comment deleted." };
}
