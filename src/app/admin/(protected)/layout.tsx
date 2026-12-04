import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/supabase/auth";
import { signOutAdmin } from "@/app/admin/actions";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getAdminSession();

  if (session.status === "unauthorized") {
    redirect("/admin/login?error=unauthorized");
  }

  if (session.status !== "authorized") {
    redirect("/admin/login");
  }

  return (
    <AdminShell email={session.email} signOutAction={signOutAdmin}>
      {children}
    </AdminShell>
  );
}
