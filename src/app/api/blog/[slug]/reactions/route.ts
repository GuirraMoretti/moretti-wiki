import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { createSupabasePublicClient } from "@/lib/supabase/server";
import {
  VOTER_COOKIE_NAME,
  isCrossSiteRequest,
  isValidVoterCookie,
  validateBlogSlug,
} from "@/lib/blog/engagement";
import { hashVisitorIdentity } from "@/lib/blog/engagement-server";

export const dynamic = "force-dynamic";

interface ReactionRpcRow {
  thumbs_up_count: number | string;
  liked: boolean;
}

function normalizeRpcRow(data: unknown): { count: number; liked: boolean } {
  const row = (Array.isArray(data) ? data[0] : data) as
    | Partial<ReactionRpcRow>
    | undefined;
  const count = Number(row?.thumbs_up_count ?? 0);
  return {
    count: Number.isFinite(count) && count >= 0 ? count : 0,
    liked: Boolean(row?.liked),
  };
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug: rawSlug } = await context.params;
  const slug = validateBlogSlug(rawSlug);
  if (!slug) {
    return NextResponse.json(
      { error: "Invalid article slug." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return NextResponse.json(
      { count: 0, liked: false, configured: false },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  const rawCookie = request.cookies.get(VOTER_COOKIE_NAME)?.value;
  const voterHash = isValidVoterCookie(rawCookie)
    ? hashVisitorIdentity(rawCookie, "voter")
    : null;

  const { data, error } = await supabase.rpc("get_blog_reactions_summary", {
    p_entry_slug: slug,
    p_voter_hash: voterHash,
  });

  if (error) {
    return NextResponse.json(
      { count: 0, liked: false, configured: false },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  const summary = normalizeRpcRow(data);
  return NextResponse.json(
    { ...summary, configured: true },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  if (isCrossSiteRequest(request.headers)) {
    return NextResponse.json(
      { error: "Cross-site requests are not allowed." },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  const { slug: rawSlug } = await context.params;
  const slug = validateBlogSlug(rawSlug);
  if (!slug) {
    return NextResponse.json(
      { error: "Invalid article slug." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Reactions are unavailable right now." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  const existingCookie = request.cookies.get(VOTER_COOKIE_NAME)?.value;
  const voterId = isValidVoterCookie(existingCookie)
    ? existingCookie
    : randomUUID();
  const voterHash = hashVisitorIdentity(voterId, "voter");

  const { data, error } = await supabase.rpc("toggle_blog_reaction", {
    p_entry_slug: slug,
    p_voter_hash: voterHash,
  });

  if (error) {
    if (error.code === "P0002" || error.message.includes("article_not_found")) {
      return NextResponse.json(
        { error: "Article not found." },
        { status: 404, headers: { "Cache-Control": "no-store" } }
      );
    }
    return NextResponse.json(
      { error: "Could not update reaction." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }

  const summary = normalizeRpcRow(data);
  const response = NextResponse.json(
    { ...summary, configured: true },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );

  if (!isValidVoterCookie(existingCookie)) {
    response.cookies.set(VOTER_COOKIE_NAME, voterId, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
  }

  return response;
}
