import { redirect } from "next/navigation";

export default function LegacyAdminHonorsRedirect() {
  redirect("/admin/feed?type=honor");
}
