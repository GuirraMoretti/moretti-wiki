"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  PenLine,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import type { UnifiedEntry } from "@/lib/content/types";
import {
  deleteBlogPostAction,
  setBlogPublishedAction,
} from "@/app/admin/(protected)/blog-actions";
import { countWords } from "@/lib/admin/blog-studio";
import { estimateReadingTimeMinutes } from "@/lib/blog/reading-time";

interface BlogStudioIndexProps {
  initialPosts: UnifiedEntry[];
}

type StatusFilter = "all" | "draft" | "published";

export function BlogStudioIndex({ initialPosts }: BlogStudioIndexProps) {
  const router = useRouter();
  const [posts, setPosts] = useState<UnifiedEntry[]>(initialPosts);
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [query, setQuery] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const counts = useMemo(() => {
    const drafts = posts.filter((p) => !p.published).length;
    const published = posts.filter((p) => p.published).length;
    return { all: posts.length, drafts, published };
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (filter === "draft" && post.published) return false;
      if (filter === "published" && !post.published) return false;
      if (!q) return true;
      const title = post.title.en.toLowerCase();
      const topic = (post.metadata.topic?.en ?? "").toLowerCase();
      const slug = (post.slug ?? "").toLowerCase();
      return title.includes(q) || topic.includes(q) || slug.includes(q);
    });
  }, [posts, filter, query]);

  const handleTogglePublished = (post: UnifiedEntry) => {
    setErrorMessage(null);
    setStatusMessage(null);
    const nextPublished = !post.published;

    startTransition(async () => {
      const res = await setBlogPublishedAction(post.id, nextPublished);
      if (!res.ok) {
        setErrorMessage(res.error);
        return;
      }
      setPosts((prev) =>
        prev.map((item) =>
          item.id === post.id ? { ...item, published: nextPublished } : item
        )
      );
      setStatusMessage(res.message);
      router.refresh();
    });
  };

  const handleDelete = (post: UnifiedEntry) => {
    if (
      typeof window !== "undefined" &&
      !window.confirm(`Delete "${post.title.en}" permanently?`)
    ) {
      return;
    }

    setErrorMessage(null);
    setStatusMessage(null);

    startTransition(async () => {
      const res = await deleteBlogPostAction(post.id);
      if (!res.ok) {
        setErrorMessage(res.error);
        return;
      }
      setPosts((prev) => prev.filter((item) => item.id !== post.id));
      setStatusMessage(res.message);
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[var(--color-border)] pb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--color-heading)]">
            Blog Studio
          </h1>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            Write and save drafts anywhere on mobile or desktop. Publish when
            ready.
          </p>
        </div>
        <Link
          href="/admin/blog/new"
          className="inline-flex min-h-[40px] items-center gap-1.5 bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-primary-hover)]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New Post</span>
        </Link>
      </header>

      {statusMessage && (
        <div
          role="status"
          className="border border-[var(--color-primary)]/30 bg-[var(--color-primary-tint)] px-4 py-2.5 text-sm font-medium text-[var(--color-primary)]"
        >
          {statusMessage}
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700"
        >
          {errorMessage}
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Filter blog posts"
          className="inline-flex border border-[var(--color-border)] bg-white"
        >
          {(
            [
              { id: "all", label: `All (${counts.all})` },
              { id: "draft", label: `Drafts (${counts.drafts})` },
              { id: "published", label: `Published (${counts.published})` },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`min-h-[38px] border-r border-[var(--color-border)] px-3.5 py-1.5 text-xs font-semibold transition-colors last:border-r-0 ${
                  active
                    ? "bg-[var(--color-primary-tint)] text-[var(--color-primary)]"
                    : "bg-white text-[var(--color-muted)] hover:bg-[var(--color-surface)] hover:text-[var(--color-heading)]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <label className="relative block w-full sm:w-64">
          <span className="sr-only">Search posts</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search posts..."
            className="min-h-[38px] w-full border border-[var(--color-border)] bg-white py-1.5 pr-3 pl-8 text-sm text-[var(--color-heading)] focus:border-[var(--color-primary)] focus:outline-none"
          />
        </label>
      </div>

      <div className="border border-[var(--color-border)] bg-white">
        {filteredPosts.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-[var(--color-heading)]">
              {posts.length === 0
                ? "No blog posts yet."
                : "No posts match this filter."}
            </p>
            <p className="mt-1 text-xs text-[var(--color-muted)]">
              Start a draft anytime—even a quick outline from your phone.
            </p>
            <Link
              href="/admin/blog/new"
              className="mt-4 inline-flex items-center gap-1.5 border border-[var(--color-primary)] bg-[var(--color-primary-tint)] px-3.5 py-2 text-xs font-semibold text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-white"
            >
              <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Write your first post</span>
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-[var(--color-border)]">
            {filteredPosts.map((post) => {
              const bodyText = post.metadata.body?.en ?? "";
              const words = countWords(bodyText);
              const readMins = estimateReadingTimeMinutes(
                bodyText || post.summary.en
              );
              const topic = post.metadata.topic?.en || "Writing";

              return (
                <li
                  key={post.id}
                  className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`border px-2 py-0.5 font-mono text-[10.5px] font-semibold uppercase tracking-wider ${
                          post.published
                            ? "border-[var(--color-primary)]/30 bg-[var(--color-primary-tint)] text-[var(--color-primary)]"
                            : "border-amber-300 bg-amber-50 text-amber-800"
                        }`}
                      >
                        {post.published ? "Published" : "Draft"}
                      </span>

                      {post.featured && (
                        <span className="inline-flex items-center gap-1 border border-[var(--color-border)] bg-[var(--color-surface)] px-1.5 py-0.5 font-mono text-[10.5px] font-semibold text-[var(--color-heading)]">
                          <Star
                            className="h-2.5 w-2.5 fill-current text-[var(--color-primary)]"
                            aria-hidden="true"
                          />
                          <span>Featured</span>
                        </span>
                      )}
                    </div>

                    <Link
                      href={`/admin/blog/${post.id}`}
                      className="block truncate text-base font-bold text-[var(--color-heading)] hover:text-[var(--color-primary)]"
                    >
                      {post.title.en || "Untitled Draft"}
                    </Link>

                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-xs text-[var(--color-muted)]">
                      <span>{post.date}</span>
                      <span>·</span>
                      <span>{topic}</span>
                      <span>·</span>
                      <span>
                        {readMins} min read ({words} words)
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                    <Link
                      href={`/admin/blog/${post.id}`}
                      className="inline-flex min-h-[38px] items-center gap-1.5 bg-[var(--color-primary)] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--color-primary-hover)]"
                    >
                      <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{post.published ? "Edit" : "Continue writing"}</span>
                    </Link>

                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleTogglePublished(post)}
                      className="min-h-[38px] border border-[var(--color-border)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--color-heading)] transition-colors hover:border-slate-400 hover:bg-[var(--color-surface)] disabled:opacity-50"
                    >
                      {post.published ? "Move to Draft" : "Publish"}
                    </button>

                    {post.published && post.slug && (
                      <Link
                        href={`/en/blog/${post.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[38px] items-center gap-1 border border-[var(--color-border)] bg-white px-2.5 py-1.5 text-xs font-semibold text-[var(--color-text)] hover:border-slate-400 hover:text-[var(--color-primary)]"
                      >
                        <span>Live</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    )}

                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleDelete(post)}
                      aria-label={`Delete ${post.title.en}`}
                      className="inline-flex min-h-[38px] items-center justify-center border border-red-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:border-red-400 hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
