import { createHash } from "node:crypto";

export function hashVisitorIdentity(
  rawValue: string,
  purpose: "ip" | "voter",
  explicitSalt?: string
): string {
  const salt =
    explicitSalt ??
    process.env.BLOG_ENGAGEMENT_SALT ??
    process.env.NEXT_PUBLIC_SUPABASE_URL ??
    "moretti-blog-engagement-v1";

  return createHash("sha256")
    .update(`${purpose}:${salt}:${rawValue.trim()}`)
    .digest("hex");
}
