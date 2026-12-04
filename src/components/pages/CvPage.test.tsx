import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import CvPage from "@/app/[locale]/cv/page";
import { EMPTY_PROFILE } from "@/lib/content/types";
import * as repository from "@/lib/content/repository";

describe("PDF-only CvPage", () => {
  it("renders embedded PDF viewer and /resume.pdf download button when cvPdfUrl is present", async () => {
    vi.spyOn(repository, "getSiteProfile").mockResolvedValue({
      ...EMPTY_PROFILE,
      cvPdfUrl: "https://example.supabase.co/storage/v1/object/public/site-assets/cv/resume.pdf",
    });

    const element = await CvPage({ params: Promise.resolve({ locale: "en" }) });
    render(element);

    const downloadLink = screen.getByRole("link", { name: /Download CV \(PDF\)/i });
    expect(downloadLink).toHaveAttribute("href", "/resume.pdf");

    const iframe = screen.getByTitle("CV");
    expect(iframe).toHaveAttribute("src", "/resume.pdf");
  });

  it("renders localized empty state when no CV PDF is uploaded", async () => {
    vi.spyOn(repository, "getSiteProfile").mockResolvedValue({
      ...EMPTY_PROFILE,
      cvPdfUrl: null,
    });

    const element = await CvPage({ params: Promise.resolve({ locale: "en" }) });
    render(element);

    expect(screen.queryByTitle("CV")).not.toBeInTheDocument();
    expect(screen.getByText("No published items yet.")).toBeInTheDocument();
  });
});
