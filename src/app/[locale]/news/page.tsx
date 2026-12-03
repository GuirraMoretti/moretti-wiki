import { notFound } from "next/navigation";
import { isValidLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getRecentNews } from "@/lib/content/repository";
import { PageTitle } from "@/components/pages/PageTitle";
import { NewsList } from "@/components/landing/NewsList";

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
      {news.length === 0 ? (
        <p className="border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-sm text-[var(--color-muted)]">
          {dictionary.pages.emptyState}
        </p>
      ) : (
        <NewsList
          locale={locale}
          news={news}
          dictionary={dictionary}
          showHeader={false}
        />
      )}
    </div>
  );
}
