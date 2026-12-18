"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ThumbsUp } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import {
  MAX_AUTHOR_NAME_LENGTH,
  MAX_COMMENT_LENGTH,
  formatCommentDate,
  type PublicBlogComment,
} from "@/lib/blog/engagement";

interface ArticleEngagementProps {
  slug: string;
  locale: Locale;
  dark: boolean;
  dictionary: Dictionary;
}

type FeedbackState =
  | { kind: "idle" }
  | { kind: "approved"; message: string }
  | { kind: "pending"; message: string }
  | { kind: "error"; message: string };

export function ArticleEngagement({
  slug,
  locale,
  dark,
  dictionary,
}: ArticleEngagementProps) {
  const [thumbsCount, setThumbsCount] = useState(0);
  const [liked, setLiked] = useState(false);
  const [togglingThumb, setTogglingThumb] = useState(false);
  const [comments, setComments] = useState<PublicBlogComment[]>([]);
  const [authorName, setAuthorName] = useState("");
  const [commentBody, setCommentBody] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState>({ kind: "idle" });

  useEffect(() => {
    let cancelled = false;
    const encodedSlug = encodeURIComponent(slug);

    async function loadEngagement() {
      try {
        const [reactionsRes, commentsRes] = await Promise.all([
          fetch(`/api/blog/${encodedSlug}/reactions`, { cache: "no-store" }),
          fetch(`/api/blog/${encodedSlug}/comments`, { cache: "no-store" }),
        ]);

        if (!cancelled && reactionsRes.ok) {
          const data = (await reactionsRes.json()) as {
            count?: number;
            liked?: boolean;
          };
          setThumbsCount(typeof data.count === "number" ? data.count : 0);
          setLiked(Boolean(data.liked));
        }

        if (!cancelled && commentsRes.ok) {
          const data = (await commentsRes.json()) as {
            comments?: PublicBlogComment[];
          };
          setComments(Array.isArray(data.comments) ? data.comments : []);
        }
      } catch {
        // Degrade silently so the reading experience stays uninterrupted.
      }
    }

    loadEngagement();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const handleToggleThumb = async () => {
    if (togglingThumb) return;

    const prevLiked = liked;
    const prevCount = thumbsCount;
    const nextLiked = !prevLiked;
    const nextCount = Math.max(0, prevCount + (nextLiked ? 1 : -1));

    setLiked(nextLiked);
    setThumbsCount(nextCount);
    setTogglingThumb(true);

    try {
      const res = await fetch(
        `/api/blog/${encodeURIComponent(slug)}/reactions`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        }
      );

      if (!res.ok) {
        setLiked(prevLiked);
        setThumbsCount(prevCount);
        return;
      }

      const data = (await res.json()) as { count?: number; liked?: boolean };
      if (typeof data.count === "number") setThumbsCount(data.count);
      if (typeof data.liked === "boolean") setLiked(data.liked);
    } catch {
      setLiked(prevLiked);
      setThumbsCount(prevCount);
    } finally {
      setTogglingThumb(false);
    }
  };

  const handleSubmitComment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const trimmedName = authorName.trim();
    const trimmedBody = commentBody.trim();
    if (!trimmedName || trimmedBody.length < 2) {
      setFeedback({ kind: "error", message: dictionary.blog.commentError });
      return;
    }

    setSubmitting(true);
    setFeedback({ kind: "idle" });

    try {
      const res = await fetch(
        `/api/blog/${encodeURIComponent(slug)}/comments`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            authorName: trimmedName,
            body: trimmedBody,
            website,
          }),
        }
      );

      const data = (await res.json().catch(() => ({}))) as {
        status?: "approved" | "pending";
        comment?: PublicBlogComment;
        error?: string;
        code?: string;
      };

      if (res.status === 429 || data.code === "rate_limited") {
        setFeedback({
          kind: "error",
          message: dictionary.blog.commentRateLimited,
        });
        return;
      }

      if (!res.ok) {
        setFeedback({
          kind: "error",
          message: data.error || dictionary.blog.commentError,
        });
        return;
      }

      if (data.status === "approved" && data.comment) {
        setComments((prev) => [...prev, data.comment as PublicBlogComment]);
        setAuthorName("");
        setCommentBody("");
        setWebsite("");
        setFeedback({
          kind: "approved",
          message: dictionary.blog.commentPublished,
        });
      } else {
        setAuthorName("");
        setCommentBody("");
        setWebsite("");
        setFeedback({
          kind: "pending",
          message: dictionary.blog.commentPending,
        });
      }
    } catch {
      setFeedback({
        kind: "error",
        message: dictionary.blog.commentError,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const borderClass = dark ? "border-[#2c2c2c]" : "border-[#dddddd]";
  const headingClass = dark ? "text-[#f0f0f0]" : "text-[#1a1a1a]";
  const mutedClass = dark ? "text-[#999999]" : "text-[#666666]";
  const dimClass = dark ? "text-[#777777]" : "text-[#888888]";
  const inputSurfaceClass = dark
    ? "border-[#2c2c2c] bg-[#161616] text-[#e5e5e5] placeholder:text-[#666666] focus:border-[#5eead4]"
    : "border-[#dddddd] bg-white text-[#1a1a1a] placeholder:text-[#999999] focus:border-[#0f766e]";

  return (
    <section
      aria-label={dictionary.blog.commentsHeading}
      className={`mt-14 border-t pt-7 font-sans ${borderClass}`}
    >
      {/* Clean single-action Thumbs Up row */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 border-b pb-6 ${borderClass}`}
      >
        <p className={`m-0 text-[15px] ${mutedClass}`}>
          {dictionary.blog.enjoyedReading}
        </p>
        <button
          type="button"
          onClick={handleToggleThumb}
          disabled={togglingThumb}
          aria-pressed={liked}
          aria-label={dictionary.blog.thumbsUpLabel}
          className={`inline-flex cursor-pointer items-center gap-2 border px-3.5 py-1.5 text-sm font-semibold transition-colors disabled:opacity-60 ${
            liked
              ? dark
                ? "border-[#5eead4] bg-[#0f766e]/20 text-[#5eead4]"
                : "border-[#0f766e] bg-[#e6f4f1] text-[#0f766e]"
              : dark
                ? "border-[#333333] bg-[#161616] text-[#d0d0d0] hover:border-[#666666]"
                : "border-[#dddddd] bg-white text-[#1a1a1a] hover:border-[#1a1a1a]"
          }`}
        >
          <ThumbsUp
            className={`h-4 w-4 ${liked ? "fill-current" : ""}`}
            aria-hidden="true"
          />
          <span className="tabular-nums">{thumbsCount}</span>
        </button>
      </div>

      {/* Editorial Comments Section */}
      <div className="pt-7">
        <h2
          style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
          className={`m-0 text-[22px] font-bold leading-snug tracking-[-0.01em] ${headingClass}`}
        >
          {dictionary.blog.commentsHeading}
        </h2>

        {comments.length > 0 && (
          <ul
            className={`mt-5 divide-y border-t border-b ${
              dark
                ? "divide-[#2c2c2c] border-[#2c2c2c]"
                : "divide-[#e5e5e5] border-[#dddddd]"
            }`}
          >
            {comments.map((comment) => (
              <li key={comment.id} className="py-4">
                <div className="mb-1 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                  <span className={`text-[14.5px] font-bold ${headingClass}`}>
                    {comment.authorName}
                  </span>
                  <time
                    dateTime={comment.createdAt}
                    className={`font-mono text-[11.5px] ${dimClass}`}
                  >
                    {formatCommentDate(comment.createdAt, locale)}
                  </time>
                </div>
                <p
                  className={`m-0 whitespace-pre-wrap break-words text-[15px] leading-[1.6] ${
                    dark ? "text-[#d0d0d0]" : "text-[#2a2a2a]"
                  }`}
                >
                  {comment.body}
                </p>
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={handleSubmitComment} className="mt-5 space-y-3">
          {/* Honeypot field — invisible to real readers, catches automated bots */}
          <div className="sr-only" aria-hidden="true">
            <label htmlFor={`comment-website-${slug}`}>Website</label>
            <input
              id={`comment-website-${slug}`}
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor={`comment-name-${slug}`} className="sr-only">
              {dictionary.blog.commentNameLabel}
            </label>
            <input
              id={`comment-name-${slug}`}
              type="text"
              required
              maxLength={MAX_AUTHOR_NAME_LENGTH}
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder={dictionary.blog.commentNamePlaceholder}
              className={`w-full max-w-xs border px-3 py-2 text-sm outline-none transition-colors ${inputSurfaceClass}`}
            />
          </div>

          <div>
            <label htmlFor={`comment-body-${slug}`} className="sr-only">
              {dictionary.blog.commentBodyLabel}
            </label>
            <textarea
              id={`comment-body-${slug}`}
              rows={3}
              required
              minLength={2}
              maxLength={MAX_COMMENT_LENGTH}
              value={commentBody}
              onChange={(e) => setCommentBody(e.target.value)}
              placeholder={dictionary.blog.commentBodyPlaceholder}
              className={`w-full resize-y border px-3 py-2.5 text-[14.5px] leading-relaxed outline-none transition-colors ${inputSurfaceClass}`}
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className={`cursor-pointer border px-4 py-2 text-[13.5px] font-semibold transition-colors disabled:opacity-60 ${
                dark
                  ? "border-[#f0f0f0] bg-[#f0f0f0] text-[#111111] hover:bg-white"
                  : "border-[#1a1a1a] bg-[#1a1a1a] text-[#fafaf8] hover:bg-[#333333]"
              }`}
            >
              {submitting
                ? dictionary.blog.commentSubmitting
                : dictionary.blog.commentSubmit}
            </button>
          </div>

          {feedback.kind !== "idle" && (
            <p
              role={feedback.kind === "error" ? "alert" : "status"}
              className={`m-0 border px-3.5 py-2.5 text-sm ${
                feedback.kind === "approved"
                  ? dark
                    ? "border-[#0f766e] bg-[#0f766e]/15 text-[#5eead4]"
                    : "border-[#0f766e]/40 bg-[#e6f4f1] text-[#0f766e]"
                  : feedback.kind === "pending"
                    ? dark
                      ? "border-[#854d0e] bg-[#422006]/40 text-[#fde68a]"
                      : "border-[#d97706]/40 bg-[#fef3c7] text-[#92400e]"
                    : dark
                      ? "border-red-800 bg-red-950/50 text-red-200"
                      : "border-red-300 bg-red-50 text-red-700"
              }`}
            >
              {feedback.message}
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
