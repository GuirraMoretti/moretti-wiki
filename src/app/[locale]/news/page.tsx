import { notFound } from "next/navigation";
import { sectionMetadata } from "@/lib/page-metadata";
import { isValidLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getRecentNews } from "@/lib/content/repository";
import { PageTitle } from "@/components/pages/PageTitle";
import { NewsBoard } from "@/components/pages/NewsBoard";

export const generateMetadata = sectionMetadata(
  "news",
  "/news",
  "newsSubtitle"
);

export default async function NewsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  const dictionary = getDictionary(locale);
  const news = await getRecentNews();

  return (
    <div>
      <PageTitle
        title={dictionary.nav.news}
        subtitle={dictionary.pages.newsSubtitle}
      />
      <NewsBoard locale={locale} items={news} dictionary={dictionary} />
    </div>
  );
}
