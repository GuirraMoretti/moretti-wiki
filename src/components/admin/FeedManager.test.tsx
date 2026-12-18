import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { saveEntryAction } from "@/app/admin/(protected)/entry-actions";
import { FeedManager } from "./FeedManager";
import type { UnifiedEntry } from "@/lib/content/types";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));

vi.mock("@/app/admin/(protected)/entry-actions", () => ({
  saveEntryAction: vi.fn(async () => ({ ok: true, message: "Saved." })),
  toggleEntryPublishedAction: vi.fn(async () => ({
    ok: true,
    message: "Updated.",
  })),
  toggleEntryNewsAction: vi.fn(async () => ({
    ok: true,
    message: "News updated.",
  })),
  deleteEntryAction: vi.fn(async () => ({ ok: true, message: "Deleted." })),
  reorderEntriesAction: vi.fn(async () => ({ ok: true, message: "Reordered." })),
}));

const SAMPLE_ENTRIES: UnifiedEntry[] = [
  {
    id: "e1",
    type: "milestone",
    slug: null,
    date: "2026-11",
    year: "2026",
    title: { en: "UFC Informa Feature" },
    summary: { en: "Featured on campus portal." },
    url: "https://ufc.br",
    imageUrl: null,
    showInNews: true,
    featured: true,
    displayOrder: 1,
    published: true,
    metadata: { category: "Press" },
  },
  {
    id: "e2",
    type: "research",
    slug: null,
    date: "2026-10",
    year: "2026",
    title: { en: "IHC Accessibility Paper" },
    summary: { en: "Published at SBC IHC." },
    url: "https://doi.org/10.1234/ihc",
    imageUrl: null,
    showInNews: false,
    featured: false,
    displayOrder: 1,
    published: true,
    metadata: { venue: "SBC IHC" },
  },
];

describe("FeedManager", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("filters entries by type tab", async () => {
    const user = userEvent.setup();
    render(<FeedManager initialItems={SAMPLE_ENTRIES} />);

    expect(screen.getByText("UFC Informa Feature")).toBeInTheDocument();
    expect(screen.getByText("IHC Accessibility Paper")).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /Research/i }));

    expect(screen.queryByText("UFC Informa Feature")).not.toBeInTheDocument();
    expect(screen.getByText("IHC Accessibility Paper")).toBeInTheDocument();
  });

  it("opens unified composer and reveals type-specific fields when switching entry types", async () => {
    const user = userEvent.setup();
    render(<FeedManager initialItems={SAMPLE_ENTRIES} />);

    await user.click(screen.getByRole("button", { name: /Add Entry/i }));

    // Default milestone shows Category and Show in Recent News checked
    expect(screen.getByLabelText("Category")).toBeInTheDocument();
    expect(screen.getByLabelText("Show in Recent News")).toBeChecked();

    // Switch to Research -> shows Venue input
    await user.click(screen.getByRole("button", { name: "Research" }));
    expect(
      screen.getByLabelText("Venue / Conference / Journal")
    ).toBeInTheDocument();

    // Switch to Certification -> shows Issuer input
    await user.click(screen.getByRole("button", { name: "Certification" }));
    expect(screen.getByLabelText("Issuer")).toBeInTheDocument();

    // Switch to Blog (note) -> shows URL Slug input
    await user.click(screen.getByRole("button", { name: "Blog" }));
    expect(
      screen.getByLabelText("URL Slug (auto-generated if blank)")
    ).toBeInTheDocument();
  });

  it("allows editing an existing entry to change its Entry Type (e.g. Milestone -> Post) and Category, and syncs refreshed items", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<FeedManager initialItems={SAMPLE_ENTRIES} />);

    // Open Edit composer on the first entry (Milestone)
    const editButtons = screen.getAllByRole("button", { name: "Edit" });
    await user.click(editButtons[0]);

    expect(
      screen.getByRole("button", { name: "Milestone" })
    ).toHaveAttribute("aria-pressed", "true");

    // Change Entry Type from Milestone to Post
    await user.click(screen.getByRole("button", { name: "Post" }));
    expect(screen.getByRole("button", { name: "Post" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );

    // Change Category value
    const categoryInput = screen.getByLabelText("Category");
    await user.clear(categoryInput);
    await user.type(categoryInput, "LinkedIn");

    // Save entry and verify FormData submits updated id, type, and meta_category
    await user.click(screen.getByRole("button", { name: "Save Entry" }));

    expect(saveEntryAction).toHaveBeenCalledTimes(1);
    const submittedFormData = vi.mocked(saveEntryAction).mock
      .calls[0][0] as FormData;
    expect(submittedFormData.get("id")).toBe("e1");
    expect(submittedFormData.get("type")).toBe("post");
    expect(submittedFormData.get("meta_category")).toBe("LinkedIn");

    // Simulate server refresh delivering the updated entry type
    const updatedEntries: UnifiedEntry[] = [
      {
        ...SAMPLE_ENTRIES[0],
        type: "post",
        metadata: { category: "LinkedIn" },
      },
      SAMPLE_ENTRIES[1],
    ];
    rerender(<FeedManager initialItems={updatedEntries} />);

    // Verify tab counts and list immediately reflect the new type (Post (1), Milestone (0))
    expect(screen.getByRole("tab", { name: "Post (1)" })).toBeInTheDocument();
    expect(
      screen.getByRole("tab", { name: "Milestone (0)" })
    ).toBeInTheDocument();
  });

  it("updates Live Preview in real time as user types, switches views/locales, and toggles Hide/Show Preview", async () => {
    const user = userEvent.setup();
    render(<FeedManager initialItems={SAMPLE_ENTRIES} />);

    await user.click(screen.getByRole("button", { name: /Add Entry/i }));

    // Live preview opens by default with blank-title fallback
    const preview = await screen.findByRole("region", {
      name: "Live Preview",
    });
    expect(
      within(preview).getByRole("heading", { level: 3, name: "Untitled Entry" })
    ).toBeInTheDocument();

    // Typing EN title updates preview live
    const titleEn = screen.getByLabelText("Title (EN)");
    await user.type(titleEn, "Live Preview Launch");
    expect(
      within(preview).getByRole("heading", {
        level: 3,
        name: "Live Preview Launch",
      })
    ).toBeInTheDocument();

    // Switch Entry Type to Project -> shows Project Card | Recent News tabs when Show in Recent News is checked
    await user.click(screen.getByRole("button", { name: "Project" }));
    const projectTab = await within(preview).findByRole("tab", {
      name: "Project Card",
    });
    const newsTab = within(preview).getByRole("tab", {
      name: "Recent News",
    });
    expect(projectTab).toHaveAttribute("aria-selected", "true");

    await user.click(newsTab);
    expect(newsTab).toHaveAttribute("aria-selected", "true");

    // Switch preview language to PT -> falls back to EN title when PT is blank
    const ptPreviewTab = within(preview).getByRole("tab", { name: "PT" });
    await user.click(ptPreviewTab);
    expect(ptPreviewTab).toHaveAttribute("aria-selected", "true");
    expect(
      within(preview).getByRole("heading", {
        level: 3,
        name: "Live Preview Launch",
      })
    ).toBeInTheDocument();

    // Toggle Hide Preview / Show Preview
    await user.click(screen.getByRole("button", { name: /Hide Preview/i }));
    expect(
      screen.queryByRole("region", { name: "Live Preview" })
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Show Preview/i }));
    expect(
      screen.getByRole("region", { name: "Live Preview" })
    ).toBeInTheDocument();
  });
});
