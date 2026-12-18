import { notFound, permanentRedirect } from "next/navigation";
import { buildLocalizedHref, isValidLocale } from "@/lib/i18n/config";

export default async function NoteDetailRedirectPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) notFound();

  permanentRedirect(
    buildLocalizedHref(locale, `/blog/${encodeURIComponent(slug)}`)
  );
}
