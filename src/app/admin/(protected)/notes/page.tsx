import { redirect } from "next/navigation";

export default function LegacyAdminNotesRedirect() {
  redirect("/admin/feed?type=note");
}
