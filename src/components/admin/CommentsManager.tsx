"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { Check, EyeOff, Trash2 } from "lucide-react";
import {
  formatCommentDate,
  type AdminBlogComment,
} from "@/lib/blog/engagement";
import type { CommentActionResult } from "@/app/admin/(protected)/comment-actions";

type FilterTab = "pending" | "approved" | "all";

interface CommentsManagerProps {
  initialComments: AdminBlogComment[];
  onApprove: (id: string) => Promise<CommentActionResult>;
  onUnapprove: (id: string) => Promise<CommentActionResult>;
  onDelete: (id: string) => Promise<CommentActionResult>;
}

export function CommentsManager({
  initialComments,
  onApprove,
  onUnapprove,
  onDelete,
}: CommentsManagerProps) {
  const [comments, setComments] = useState<AdminBlogComment[]>(initialComments);
  const [activeTab, setActiveTab] = useState<FilterTab>(() =>
    initialComments.some((c) => c.status === "pending") ? "pending" : "all"
  );
  const [notice, setNotice] = useState<{
    kind: "ok" | "error";
    text: string;
  } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const counts = useMemo(() => {
    let pending = 0;
    let approved = 0;
    for (const comment of comments) {
      if (comment.status === "pending") pending++;
      else approved++;
    }
    return { pending, approved, all: comments.length };
  }, [comments]);

  const filtered = useMemo(() => {
    if (activeTab === "all") return comments;
    return comments.filter((c) => c.status === activeTab);
  }, [comments, activeTab]);

  const runAction = (
    id: string,
    action: () => Promise<CommentActionResult>,
    onSuccess: () => void
  ) => {
    setNotice(null);
    setBusyId(id);
    startTransition(async () => {
      try {
        const res = await action();
        if (res.ok) {
          onSuccess();
          setNotice({ kind: "ok", text: res.message });
        } else {
          setNotice({ kind: "error", text: res.error });
        }
      } catch {
        setNotice({ kind: "error", text: "Action failed. Please try again." });
      } finally {
        setBusyId(null);
      }
    });
  };

  const tabs: Array<{ key: FilterTab; label: string; count: number }> = [
    { key: "pending", label: "Pending", count: counts.pending },
    { key: "approved", label: "Approved", count: counts.approved },
    { key: "all", label: "All", count: counts.all },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter comments by moderation status"
          className="flex flex-wrap gap-1.5"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex cursor-pointer items-center gap-2 border px-3 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "border-[var(--color-primary)] bg-[var(--color-primary-tint)] font-semibold text-[var(--color-primary)]"
                    : "border-[var(--color-border)] bg-white text-[var(--color-text)] hover:border-slate-400"
                }`}
              >
                <span>{tab.label}</span>
                <span className="font-mono text-xs opacity-75">
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <p className="text-xs text-[var(--color-muted)]">
          Auto-publish limit: first 3 comments/hour go live; additional ones
          queue here.
        </p>
      </div>

      {notice && (
        <div
          role={notice.kind === "error" ? "alert" : "status"}
          className={`border px-3.5 py-2.5 text-sm ${
            notice.kind === "ok"
              ? "border-[var(--color-primary)]/40 bg-[var(--color-primary-tint)] text-[var(--color-primary)]"
              : "border-red-300 bg-red-50 text-red-700"
          }`}
        >
          {notice.text}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="border border-[var(--color-border)] bg-white p-8 text-center text-sm text-[var(--color-muted)]">
          {activeTab === "pending"
            ? "No comments awaiting moderation."
            : "No comments in this view yet."}
        </div>
      ) : (
        <ul className="divide-y divide-[var(--color-border)] border border-[var(--color-border)] bg-white">
          {filtered.map((comment) => {
            const disabled = isPending && busyId === comment.id;
            return (
              <li key={comment.id} className="space-y-3 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={`px-2 py-0.5 font-mono font-semibold uppercase tracking-wide ${
                        comment.status === "pending"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-[var(--color-primary-tint)] text-[var(--color-primary)]"
                      }`}
                    >
                      {comment.status}
                    </span>
                    <Link
                      href={`/en/blog/${comment.entrySlug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-[var(--color-muted)] hover:text-[var(--color-primary)] hover:underline"
                    >
                      /blog/{comment.entrySlug}
                    </Link>
                    <span className="text-[var(--color-muted)]">·</span>
                    <span className="font-semibold text-[var(--color-heading)]">
                      {comment.authorName}
                    </span>
                    <span className="text-[var(--color-muted)]">·</span>
                    <time
                      dateTime={comment.createdAt}
                      className="font-mono text-[var(--color-muted)]"
                    >
                      {formatCommentDate(comment.createdAt, "en")}
                    </time>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {comment.status === "pending" ? (
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() =>
                          runAction(
                            comment.id,
                            () => onApprove(comment.id),
                            () =>
                              setComments((prev) =>
                                prev.map((c) =>
                                  c.id === comment.id
                                    ? { ...c, status: "approved" }
                                    : c
                                )
                              )
                          )
                        }
                        className="inline-flex cursor-pointer items-center gap-1 border border-[var(--color-primary)] bg-[var(--color-primary)] px-2.5 py-1 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Approve</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() =>
                          runAction(
                            comment.id,
                            () => onUnapprove(comment.id),
                            () =>
                              setComments((prev) =>
                                prev.map((c) =>
                                  c.id === comment.id
                                    ? { ...c, status: "pending" }
                                    : c
                                )
                              )
                          )
                        }
                        className="inline-flex cursor-pointer items-center gap-1 border border-[var(--color-border)] bg-white px-2.5 py-1 text-xs font-semibold text-[var(--color-heading)] hover:border-slate-400 disabled:opacity-50"
                      >
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Hide</span>
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() =>
                        runAction(
                          comment.id,
                          () => onDelete(comment.id),
                          () =>
                            setComments((prev) =>
                              prev.filter((c) => c.id !== comment.id)
                            )
                        )
                      }
                      className="inline-flex cursor-pointer items-center gap-1 border border-red-200 bg-white px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>

                <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-[var(--color-text)]">
                  {comment.body}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
