import { notFound } from "next/navigation";
import { isValidLocale } from "@/lib/i18n/config";
import { AboutWorkingBlock } from "@/components/pages/AboutWorkingBlock";

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  return <AboutWorkingBlock locale={locale} />;
}
