import { redirect } from "next/navigation";

export default function LegacyAdminProjectsRedirect() {
  redirect("/admin/feed?type=project");
}
