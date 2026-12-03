import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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

    // Switch to Note -> shows URL Slug input
    await user.click(screen.getByRole("button", { name: "Note" }));
    expect(
      screen.getByLabelText("URL Slug (auto-generated if blank)")
    ).toBeInTheDocument();
  });
});
