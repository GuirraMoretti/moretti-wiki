import { redirect } from "next/navigation";
import { getAdminOAuthProvider, getAdminSession } from "@/lib/supabase/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { signInWithOAuthAdmin } from "@/app/admin/actions";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const dynamic = "force-dynamic";

const LOGIN_ERROR_MESSAGES: Record<string, string> = {
  unauthorized: "This account is not authorized to access the admin panel.",
  oauth_denied: "Sign-in was canceled or denied by the authentication provider.",
  oauth_failed: "Unable to complete sign-in. Please try again.",
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await getAdminSession();
  if (session.status === "authorized") {
    redirect("/admin");
  }

  const { error } = await searchParams;
  const initialError =
    error && Object.hasOwn(LOGIN_ERROR_MESSAGES, error)
      ? LOGIN_ERROR_MESSAGES[error]
      : null;

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-12">
      <AdminLoginForm
        action={signInWithOAuthAdmin}
        provider={getAdminOAuthProvider()}
        isConfigured={isSupabaseConfigured()}
        initialError={initialError}
      />
    </main>
  );
}
