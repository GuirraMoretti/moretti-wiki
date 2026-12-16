import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { SEED_HONORS, SEED_NEWS, SEED_PROJECTS } from "@/lib/content/seed";
import { ProjectsFilterGrid } from "./ProjectsFilterGrid";
import { CvPrintButton } from "./CvPrintButton";
import { NewsBoard } from "./NewsBoard";
import { AboutBioContent } from "./AboutBioContent";
import { HonorsList } from "@/components/landing/HonorsList";

describe("Story 3 subpage components & clickable card model", () => {
  it("filters projects by category and resets with All", async () => {
    const user = userEvent.setup();
    const dict = getDictionary("en");

    render(
      <ProjectsFilterGrid
        locale="en"
        projects={SEED_PROJECTS}
        dictionary={dict}
      />
    );

    const initialCards = screen.getAllByRole("heading", { level: 2 });
    expect(initialCards).toHaveLength(SEED_PROJECTS.length);

    await user.click(screen.getByRole("button", { name: "Product Ops" }));
    const filteredCards = screen.getAllByRole("heading", { level: 2 });
    expect(filteredCards.length).toBeLessThan(SEED_PROJECTS.length);
    expect(filteredCards.length).toBeGreaterThan(0);

    await user.click(screen.getByRole("button", { name: "All" }));
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(
      SEED_PROJECTS.length
    );
  });

  it("renders empty state when projects array is empty", () => {
    const dict = getDictionary("pt");
    render(
      <ProjectsFilterGrid locale="pt" projects={[]} dictionary={dict} />
    );

    expect(screen.getByText("Nenhum item publicado ainda.")).toBeInTheDocument();
  });

  it("renders CvPrintButton as print trigger when cvPdfUrl is null and as link when set", async () => {
    const user = userEvent.setup();
    const printSpy = vi.spyOn(window, "print").mockImplementation(() => {});

    const { rerender } = render(
      <CvPrintButton
        cvPdfUrl={null}
        downloadLabel="Download CV (PDF)"
        printLabel="Print / Save as PDF"
      />
    );

    const btn = screen.getByRole("button", { name: "Print / Save as PDF" });
    await user.click(btn);
    expect(printSpy).toHaveBeenCalledTimes(1);

    rerender(
      <CvPrintButton
        cvPdfUrl="https://example.com/cv.pdf"
        downloadLabel="Download CV (PDF)"
        printLabel="Print / Save as PDF"
      />
    );

    const link = screen.getByRole("link", { name: "Download CV (PDF)" });
    expect(link).toHaveAttribute("href", "https://example.com/cv.pdf");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");

    printSpy.mockRestore();
  });

  it("renders clickable honors rows with both external and localized internal hyperlinks", () => {
    const dict = getDictionary("pt");
    render(
      <HonorsList locale="pt" honors={SEED_HONORS} dictionary={dict} />
    );

    const links = screen.getAllByRole("link");
    // 1 "View all" + 6 honor links
    expect(links.length).toBeGreaterThanOrEqual(7);

    const externalLink = links.find((l) =>
      l.getAttribute("href")?.includes("repositorio.ufc.br")
    );
    expect(externalLink).toHaveAttribute("target", "_blank");
    expect(externalLink).toHaveAttribute("rel", "noopener noreferrer");

    const internalLink = links.find(
      (l) => l.getAttribute("href") === "/pt/research"
    );
    expect(internalLink).toBeDefined();
  });

  it("filters news stories by category and opens/closes the story detail modal", async () => {
    const user = userEvent.setup();
    const dict = getDictionary("en");
    const newsWithCategories = [
      { ...SEED_NEWS[0], category: "Conference", featured: true },
      { ...SEED_NEWS[1], category: "Publication", featured: false },
    ];

    render(
      <NewsBoard locale="en" items={newsWithCategories} dictionary={dict} />
    );

    await user.click(screen.getByRole("button", { name: "Publication" }));
    const pubCard = screen.getByRole("button", {
      name: /Peer-reviewed Multi-Agent RAG/i,
    });
    await user.click(pubCard);

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Close modal" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("renders extended bio markdown headings, inline bold, and mailto links", () => {
    render(
      <AboutBioContent
        content={
          "Intro paragraph.\n\n### How I got here\n\n**Guides before AI.** Email me at guilherme.moretti@alu.ufc.br."
        }
      />
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "How I got here" })
    ).toBeInTheDocument();
    expect(screen.getByText("Guides before AI.").tagName).toBe("STRONG");
    expect(
      screen.getByRole("link", { name: "guilherme.moretti@alu.ufc.br" })
    ).toHaveAttribute("href", "mailto:guilherme.moretti@alu.ufc.br");
  });
});
