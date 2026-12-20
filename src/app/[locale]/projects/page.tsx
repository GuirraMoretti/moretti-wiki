import { notFound } from "next/navigation";
import { sectionMetadata } from "@/lib/page-metadata";
import { isValidLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getAllProjects } from "@/lib/content/repository";
import { PageTitle } from "@/components/pages/PageTitle";
import { ProjectsFilterGrid } from "@/components/pages/ProjectsFilterGrid";

export const generateMetadata = sectionMetadata(
  "projects",
  "/projects",
  "projectsSubtitle"
);

export default async function ProjectsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();

  const dictionary = getDictionary(locale);
  const projects = await getAllProjects();

  return (
    <div>
      <PageTitle
        title={dictionary.nav.projects}
        subtitle={dictionary.pages.projectsSubtitle}
      />
      <ProjectsFilterGrid
        locale={locale}
        projects={projects}
        dictionary={dictionary}
      />
    </div>
  );
}
