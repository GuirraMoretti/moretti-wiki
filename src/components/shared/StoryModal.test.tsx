import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StoryModal } from "./StoryModal";
import type { NewsItem } from "@/lib/content/types";

const SAMPLE_STORY: NewsItem = {
  id: "story-1",
  date: "2026-10",
  category: "Milestone",
  title: { en: "Student Organizer of Gator Hack V" },
  summary: {
    en: "First paragraph of the story.\n\nSecond paragraph thanking everyone.",
  },
  imageUrl: "/images/cover.jpg",
  galleryImages: ["/images/slide2.jpg", "/images/slide3.jpg"],
  relatedLinks: [
    { label: "LinkedIn Post", url: "https://lnkd.in/p/eKW8UtYz" },
    { label: "GitHub Repo", url: "https://github.com/GuirraMoretti" },
  ],
  published: true,
};

describe("StoryModal (Story 14 — matheus.wiki carousel & related links)", () => {
  it("renders multi-paragraph description, navigates carousel via arrows and dots, and renders Related Links", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(<StoryModal item={SAMPLE_STORY} locale="en" onClose={onClose} />);

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("First paragraph of the story.")).toBeInTheDocument();
    expect(
      screen.getByText("Second paragraph thanking everyone.")
    ).toBeInTheDocument();

    // Slide 1 of 3
    expect(
      screen.getByAltText("Student Organizer of Gator Hack V - Image 1 of 3")
    ).toHaveAttribute("src", "/images/cover.jpg");

    // Next -> Slide 2 of 3
    await user.click(screen.getByRole("button", { name: "Next image" }));
    expect(
      screen.getByAltText("Student Organizer of Gator Hack V - Image 2 of 3")
    ).toHaveAttribute("src", "/images/slide2.jpg");

    // Dot 3 -> Slide 3 of 3
    await user.click(screen.getByRole("tab", { name: "Go to image 3" }));
    expect(
      screen.getByAltText("Student Organizer of Gator Hack V - Image 3 of 3")
    ).toHaveAttribute("src", "/images/slide3.jpg");

    // Previous -> Slide 2 of 3
    await user.click(screen.getByRole("button", { name: "Previous image" }));
    expect(
      screen.getByAltText("Student Organizer of Gator Hack V - Image 2 of 3")
    ).toHaveAttribute("src", "/images/slide2.jpg");

    // Related Links
    expect(screen.getByText("Related Links")).toBeInTheDocument();
    expect(screen.getByText("LinkedIn Post:")).toBeInTheDocument();
    const linkedin = screen.getByRole("link", {
      name: "https://lnkd.in/p/eKW8UtYz",
    });
    expect(linkedin).toHaveAttribute("target", "_blank");
    expect(linkedin).toHaveAttribute("rel", "noopener noreferrer");

    // Close button
    await user.click(screen.getByRole("button", { name: "Close modal" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("hides carousel arrows and dots when only 1 image exists", () => {
    render(
      <StoryModal
        item={{ ...SAMPLE_STORY, galleryImages: [] }}
        locale="en"
        inline
      />
    );

    expect(
      screen.getByAltText("Student Organizer of Gator Hack V - Image 1 of 1")
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Next image" })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("tab", { name: "Go to image 1" })
    ).not.toBeInTheDocument();
  });
});
