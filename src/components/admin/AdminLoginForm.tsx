"use client";

import { useActionState } from "react";
import Link from "next/link";
import type { LoginActionState } from "@/app/admin/actions";
import type { AdminOAuthProvider } from "@/lib/supabase/auth";

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="currentColor"
    >
      <path d="M21.35 11.1H12v2.98h5.35c-.23 1.48-1.73 4.34-5.35 4.34-3.22 0-5.85-2.67-5.85-5.95S8.78 6.52 12 6.52c1.84 0 3.07.78 3.77 1.45l2.57-2.48C16.7 3.96 14.56 3 12 3 7.03 3 3 7.03 3 12s4.03 9 9 9c5.2 0 8.64-3.65 8.64-8.8 0-.59-.07-1.04-.29-1.1Z" />
    </svg>
  );
}

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="currentColor"
    >
      <path d="M12 2C6.48 2 2 6.58 2 12.26c0 4.53 2.87 8.37 6.84 9.73.5.1.68-.22.68-.49 0-.24-.01-.88-.01-1.72-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.08 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.3.1-2.72 0 0 .84-.28 2.75 1.05A9.3 9.3 0 0 1 12 6.84c.85 0 1.7.12 2.5.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.42.2 2.46.1 2.72.64.72 1.03 1.64 1.03 2.76 0 3.95-2.34 4.82-4.57 5.07.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.59.69.49A10.02 10.02 0 0 0 22 12.26C22 6.58 17.52 2 12 2Z" />
    </svg>
  );
}

const PROVIDER_META: Record<
  AdminOAuthProvider,
  { label: string; Icon: typeof GoogleIcon }
> = {
  google: { label: "Google", Icon: GoogleIcon },
  github: { label: "GitHub", Icon: GitHubIcon },
};

interface AdminLoginFormProps {
  action: (
    prevState: LoginActionState,
    formData: FormData
  ) => Promise<LoginActionState>;
  provider?: AdminOAuthProvider;
  isConfigured: boolean;
  initialError?: string | null;
}

export function AdminLoginForm({
  action,
  provider = "github",
  isConfigured,
  initialError = null,
}: AdminLoginFormProps) {
  const [state, formAction, isPending] = useActionState(action, {
    error: initialError,
  });

  const { label: providerLabel, Icon: ProviderIcon } = PROVIDER_META[provider];

  return (
    <div className="w-full max-w-md border border-[var(--color-border)] bg-white p-8">
      <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
        moretti-wiki · Admin
      </p>
      <h1 className="mt-2 text-2xl font-extrabold text-[var(--color-heading)]">
        Sign in
      </h1>
      <p className="mt-1 text-sm text-[var(--color-muted)]">
        Passwordless sign-in for the authorized site administrator.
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

      <form action={formAction} className="mt-6">
        <button
          type="submit"
          disabled={!isConfigured || isPending}
          className="flex w-full items-center justify-center gap-2.5 bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <ProviderIcon className="h-4 w-4 shrink-0" />
          <span>
            {isPending ? "Redirecting..." : `Continue with ${providerLabel}`}
          </span>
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
