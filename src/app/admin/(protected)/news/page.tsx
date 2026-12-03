import { redirect } from "next/navigation";

export default function LegacyAdminNewsRedirect() {
  redirect("/admin/feed?type=milestone");
}
