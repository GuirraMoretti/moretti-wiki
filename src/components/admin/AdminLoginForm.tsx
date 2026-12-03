"use client";

import { useActionState } from "react";
import Link from "next/link";
import type { LoginActionState } from "@/app/admin/actions";

interface AdminLoginFormProps {
  action: (
    prevState: LoginActionState,
    formData: FormData
  ) => Promise<LoginActionState>;
  isConfigured: boolean;
  initialError?: string | null;
}

export function AdminLoginForm({
  action,
  isConfigured,
  initialError = null,
}: AdminLoginFormProps) {
  const [state, formAction, isPending] = useActionState(action, {
    error: initialError,
  });

  return (
    <div className="w-full max-w-md border border-[var(--color-border)] bg-white p-8">
      <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
        moretti-wiki · Admin
      </p>
      <h1 className="mt-2 text-2xl font-extrabold text-[var(--color-heading)]">
        Sign in
      </h1>
      <p className="mt-1 text-sm text-[var(--color-muted)]">
        Sign in with your authorized Supabase admin account to manage site
        content.
      </p>

      {!isConfigured && (
        <div
          role="alert"
          className="mt-5 border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
        >
          Supabase environment variables are not configured yet. Add{" "}
          <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
          and{" "}
          <code className="font-mono text-xs">
            NEXT_PUBLIC_SUPABASE_ANON_KEY
          </code>{" "}
          to <code className="font-mono text-xs">.env.local</code>.
        </div>
      )}

      {state.error && (
        <div
          role="alert"
          className="mt-5 border border-red-300 bg-red-50 p-3.5 text-sm text-red-800"
        >
          {state.error}
        </div>
      )}

      <form action={formAction} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="admin-email"
            className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-heading)]"
          >
            Email
          </label>
          <input
            id="admin-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            disabled={!isConfigured || isPending}
            placeholder="guilherme.morettti@gmail.com"
            className="mt-1.5 block w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[var(--color-heading)] focus:border-[var(--color-primary)] focus:outline-none disabled:bg-slate-100"
          />
        </div>

        <div>
          <label
            htmlFor="admin-password"
            className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-heading)]"
          >
            Password
          </label>
          <input
            id="admin-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            disabled={!isConfigured || isPending}
            className="mt-1.5 block w-full border border-slate-300 bg-white px-3 py-2 text-sm text-[var(--color-heading)] focus:border-[var(--color-primary)] focus:outline-none disabled:bg-slate-100"
          />
        </div>

        <button
          type="submit"
          disabled={!isConfigured || isPending}
          className="w-full bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <div className="mt-6 border-t border-[var(--color-border)] pt-4 text-center">
        <Link
          href="/en"
          className="text-xs font-medium text-[var(--color-muted)] hover:text-[var(--color-primary)] hover:underline"
        >
          ← Back to public website
        </Link>
      </div>
    </div>
  );
}
