import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { DesignSystemShowcase } from "@/components/pages/DesignSystemShowcase";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return { title: "Not Found" };
  const dictionary = getDictionary(locale);

  return {
    title: dictionary.pages.designSystemTitle,
    description: dictionary.pages.designSystemSubtitle,
    robots: {
      index: false,
      follow: true,
    },
  };
}

export default async function DesignSystemPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  const dictionary = getDictionary(locale);

  return <DesignSystemShowcase locale={locale} dictionary={dictionary} />;
}
