import { notFound, permanentRedirect } from "next/navigation";
import { buildLocalizedHref, isValidLocale } from "@/lib/i18n/config";

export default async function NotesRedirectPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  permanentRedirect(buildLocalizedHref(locale, "/blog"));
}
