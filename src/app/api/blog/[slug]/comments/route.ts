import { NextResponse, type NextRequest } from "next/server";
import { createSupabasePublicClient } from "@/lib/supabase/server";
import {
  extractClientIp,
  isCrossSiteRequest,
  validateBlogSlug,
  validateCommentInput,
  type PublicBlogComment,
} from "@/lib/blog/engagement";
import { hashVisitorIdentity } from "@/lib/blog/engagement-server";

export const dynamic = "force-dynamic";

interface RawCommentRow {
  id: string;
  entry_slug: string;
  author_name: string;
  body: string;
  status?: string;
  created_at: string;
}

function mapPublicComment(row: RawCommentRow): PublicBlogComment {
  return {
    id: row.id,
    entrySlug: row.entry_slug,
    authorName: row.author_name,
    body: row.body,
    createdAt: row.created_at,
  };
}

export async function GET(
  _request: NextRequest,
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
      { comments: [], configured: false },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  const { data, error } = await supabase
    .from("blog_comments")
    .select("id, entry_slug, author_name, body, created_at")
    .eq("entry_slug", slug)
    .eq("status", "approved")
    .order("created_at", { ascending: true });

  if (error || !data) {
    return NextResponse.json(
      { comments: [], configured: false },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    {
      comments: (data as RawCommentRow[]).map(mapPublicComment),
      configured: true,
    },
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

  const contentType = (request.headers.get("content-type") ?? "")
    .split(";")[0]
    .trim()
    .toLowerCase();
  if (contentType !== "application/json") {
    return NextResponse.json(
      { error: "Content-Type must be application/json." },
      { status: 415, headers: { "Cache-Control": "no-store" } }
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

  let bodyJson: unknown;
  try {
    bodyJson = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (!bodyJson || typeof bodyJson !== "object") {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const payload = bodyJson as Record<string, unknown>;
  const validation = validateCommentInput({
    authorName: payload.authorName,
    body: payload.body,
    website: payload.website,
  });

  if (!validation.ok) {
    return NextResponse.json(
      { error: validation.error, code: validation.code },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  // Silent honeypot success so bots do not retry or probe validation.
  if (validation.honeypot) {
    return NextResponse.json(
      { status: "pending" },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Comments are unavailable right now." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  const ip = extractClientIp(request.headers, {
    trustCfConnectingIp: process.env.TRUST_CF_CONNECTING_IP === "true",
  });
  const ipHash = hashVisitorIdentity(ip, "ip");

  const { data, error } = await supabase.rpc("submit_blog_comment", {
    p_entry_slug: slug,
    p_author_name: validation.authorName,
    p_body: validation.body,
    p_ip_hash: ipHash,
  });

  if (error) {
    if (error.code === "P0002" || error.message.includes("article_not_found")) {
      return NextResponse.json(
        { error: "Article not found." },
        { status: 404, headers: { "Cache-Control": "no-store" } }
      );
    }
    if (error.code === "P0001" || error.message.includes("rate_limited")) {
      return NextResponse.json(
        {
          error:
            "You've posted several comments recently. Please wait a little before posting again.",
          code: "rate_limited",
        },
        { status: 429, headers: { "Cache-Control": "no-store" } }
      );
    }
    if (error.code === "22023") {
      return NextResponse.json(
        { error: "Please check your name and comment length." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }
    return NextResponse.json(
      { error: "Could not save your comment right now." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }

  const row = (Array.isArray(data) ? data[0] : data) as
    | RawCommentRow
    | undefined;
  if (!row) {
    return NextResponse.json(
      { error: "Could not save your comment right now." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }

  const status = row.status === "approved" ? "approved" : "pending";
  return NextResponse.json(
    {
      status,
      comment: status === "approved" ? mapPublicComment(row) : undefined,
    },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}
