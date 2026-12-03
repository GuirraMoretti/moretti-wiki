import { redirect } from "next/navigation";

export default function LegacyAdminResearchRedirect() {
  redirect("/admin/feed?type=research");
}
