"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, LogOut } from "lucide-react";

const ADMIN_NAV_ITEMS = [
  { label: "Overview", href: "/admin" },
  { label: "Profile", href: "/admin/profile" },
  { label: "Blog", href: "/admin/blog" },
  { label: "Feed", href: "/admin/feed" },
  { label: "Comments", href: "/admin/comments" },
  { label: "Signature", href: "/admin/signature" },
] as const;

interface AdminShellProps {
  email: string;
  signOutAction: () => Promise<void>;
  children: ReactNode;
}

export function AdminShell({
  email,
  signOutAction,
  children,
}: AdminShellProps) {
  const pathname = usePathname() || "/admin";

  // Full-viewport distraction-free writing canvas for /admin/blog/new and /admin/blog/[id]
  const isFullViewportStudio =
    pathname.startsWith("/admin/blog/") && pathname !== "/admin/blog";
  if (isFullViewportStudio) {
    return <>{children}</>;
  }

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-surface)]">
      <header className="border-b border-[var(--color-border)] bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="text-base font-extrabold tracking-tight text-[var(--color-heading)]"
            >
              Guilherme Moretti
            </Link>
            <span className="bg-[var(--color-primary-tint)] px-2 py-0.5 text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
              Admin
            </span>
          </div>

          <div className="flex items-center gap-5 text-sm">
            <span className="hidden font-mono text-xs text-[var(--color-muted)] sm:inline">
              {email}
            </span>
            <Link
              href="/en"
              className="inline-flex items-center gap-1 font-medium text-[var(--color-text)] hover:text-[var(--color-primary)]"
            >
              <span>View Site</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <form action={signOutAction}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 border border-[var(--color-border)] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--color-heading)] transition-colors hover:border-slate-400 hover:bg-[var(--color-surface)]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign out</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col gap-8 px-6 py-8 md:flex-row">
        <aside className="w-full shrink-0 md:w-52">
          <nav
            aria-label="Admin navigation"
            className="flex flex-wrap gap-1 border border-[var(--color-border)] bg-white p-2 md:flex-col"
          >
            {ADMIN_NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`px-3 py-2 text-sm transition-colors ${
                    active
                      ? "border-l-2 border-[var(--color-primary)] bg-[var(--color-primary-tint)] font-semibold text-[var(--color-primary)]"
                      : "border-l-2 border-transparent font-medium text-[var(--color-text)] hover:bg-[var(--color-surface)] hover:text-[var(--color-heading)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
