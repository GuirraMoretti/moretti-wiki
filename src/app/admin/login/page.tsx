import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/supabase/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { signInAdmin } from "@/app/admin/actions";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const dynamic = "force-dynamic";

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
    error === "unauthorized"
      ? "This account is not authorized to access the admin panel."
      : null;

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-12">
      <AdminLoginForm
        action={signInAdmin}
        isConfigured={isSupabaseConfigured()}
        initialError={initialError}
      />
    </main>
  );
}
