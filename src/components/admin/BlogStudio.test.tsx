import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { UnifiedEntry } from "@/lib/content/types";
import { writeLocalDraft } from "@/lib/admin/blog-studio";
import { BlogStudioIndex } from "./BlogStudioIndex";
import { BlogStudioEditor } from "./BlogStudioEditor";

const mockReplace = vi.fn();
const mockPush = vi.fn();
const mockRefresh = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    replace: mockReplace,
    push: mockPush,
    refresh: mockRefresh,
  }),
  usePathname: () => "/admin/blog",
}));

const mockSaveBlogPostAction = vi.fn();
const mockUploadBlogInlineImageAction = vi.fn();
const mockSetBlogPublishedAction = vi.fn();
const mockDeleteBlogPostAction = vi.fn();

vi.mock("@/app/admin/(protected)/blog-actions", () => ({
  saveBlogPostAction: (...args: unknown[]) => mockSaveBlogPostAction(...args),
  uploadBlogInlineImageAction: (...args: unknown[]) =>
    mockUploadBlogInlineImageAction(...args),
  setBlogPublishedAction: (...args: unknown[]) =>
    mockSetBlogPublishedAction(...args),
  deleteBlogPostAction: (...args: unknown[]) =>
    mockDeleteBlogPostAction(...args),
}));

const SAMPLE_POSTS: UnifiedEntry[] = [
  {
    id: "11111111-1111-1111-1111-111111111111",
    type: "note",
    slug: "agent-draft",
    date: "2026-12",
    year: "2026",
    title: { en: "Working Draft on Agents" },
    summary: { en: "Early mobile notes" },
    url: null,
    imageUrl: null,
    showInNews: false,
    featured: false,
    displayOrder: 0,
    published: false,
    metadata: {
      topic: { en: "AI Engineering" },
      body: { en: "## Outline\n\nFirst thoughts on deterministic loops." },
    },
  },
  {
    id: "22222222-2222-2222-2222-222222222222",
    type: "note",
    slug: "product-ops-essay",
    date: "2026-11",
    year: "2026",
    title: { en: "Product Ops Decision Signals" },
    summary: { en: "Three metrics that matter" },
    url: null,
    imageUrl: null,
    showInNews: true,
    featured: true,
    displayOrder: 1,
    published: true,
    metadata: {
      topic: { en: "Product Ops" },
      body: { en: "## Signals\n\nKeep dashboards tight and actionable." },
    },
  },
];

function installMemoryLocalStorage() {
  const store = new Map<string, string>();
  const storage: Storage = {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? (store.get(key) ?? null) : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
  Object.defineProperty(window, "localStorage", {
    value: storage,
    configurable: true,
    writable: true,
  });
}

describe("BlogStudioIndex", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    installMemoryLocalStorage();
  });

  it("filters between All, Drafts, and Published and searches by title/topic", async () => {
    const user = userEvent.setup();
    render(<BlogStudioIndex initialPosts={SAMPLE_POSTS} />);

    expect(screen.getByText("Working Draft on Agents")).toBeInTheDocument();
    expect(screen.getByText("Product Ops Decision Signals")).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /Drafts \(1\)/i }));
    expect(screen.getByText("Working Draft on Agents")).toBeInTheDocument();
    expect(screen.queryByText("Product Ops Decision Signals")).toBeNull();

    await user.click(screen.getByRole("tab", { name: /Published \(1\)/i }));
    expect(screen.getByText("Product Ops Decision Signals")).toBeInTheDocument();
    expect(screen.queryByText("Working Draft on Agents")).toBeNull();

    await user.click(screen.getByRole("tab", { name: /All \(2\)/i }));
    await user.type(screen.getByPlaceholderText("Search posts..."), "Signals");
    expect(screen.getByText("Product Ops Decision Signals")).toBeInTheDocument();
    expect(screen.queryByText("Working Draft on Agents")).toBeNull();
  });

  it("publishes a draft and deletes a post via Server Actions", async () => {
    const user = userEvent.setup();
    vi.spyOn(window, "confirm").mockReturnValue(true);
    mockSetBlogPublishedAction.mockResolvedValue({
      ok: true,
      message: "Post published.",
    });
    mockDeleteBlogPostAction.mockResolvedValue({
      ok: true,
      message: "Blog post deleted.",
    });

    render(<BlogStudioIndex initialPosts={SAMPLE_POSTS} />);

    await user.click(screen.getByRole("button", { name: "Publish" }));
    await waitFor(() => {
      expect(mockSetBlogPublishedAction).toHaveBeenCalledWith(
        SAMPLE_POSTS[0].id,
        true
      );
      expect(screen.getByText("Post published.")).toBeInTheDocument();
    });

    await user.click(
      screen.getByRole("button", { name: "Delete Working Draft on Agents" })
    );
    await waitFor(() => {
      expect(mockDeleteBlogPostAction).toHaveBeenCalledWith(SAMPLE_POSTS[0].id);
      expect(screen.queryByText("Working Draft on Agents")).toBeNull();
    });
  });
});

describe("BlogStudioEditor", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    installMemoryLocalStorage();
  });

  it("updates live preview, applies Markdown toolbar formatting, and saves a new draft seamlessly", async () => {
    const user = userEvent.setup();
    mockSaveBlogPostAction.mockResolvedValue({
      ok: true,
      id: "33333333-3333-3333-3333-333333333333",
      slug: "mobile-draft-idea",
      published: false,
      imageUrl: null,
      message: "Draft saved.",
    });

    render(<BlogStudioEditor initialPost={null} />);

    const titleInput = screen.getByLabelText("Article title");
    const bodyInput = screen.getByLabelText("Article Markdown body");

    await user.type(titleInput, "Mobile Draft Idea");
    await user.type(bodyInput, "Core insight");

    // Live preview mirrors typed title & body
    expect(
      screen.getByRole("heading", { name: "Mobile Draft Idea" })
    ).toBeInTheDocument();
    expect(screen.getAllByText(/2 words/i).length).toBeGreaterThan(0);

    // Toolbar inserts H2 markdown
    await user.click(screen.getByRole("button", { name: "H2" }));
    expect((bodyInput as HTMLTextAreaElement).value).toContain(
      "## Section heading"
    );

    // Save Draft submits intent=draft and replaces URL to /admin/blog/<id>
    await user.click(screen.getByRole("button", { name: "Save Draft" }));
    await waitFor(() => {
      expect(mockSaveBlogPostAction).toHaveBeenCalledTimes(1);
      const sentFormData = mockSaveBlogPostAction.mock.calls[0][0] as FormData;
      expect(sentFormData.get("intent")).toBe("draft");
      expect(sentFormData.get("title")).toBe("Mobile Draft Idea");
      expect(mockReplace).toHaveBeenCalledWith(
        "/admin/blog/33333333-3333-3333-3333-333333333333"
      );
    });
  });

  it("opens Settings drawer to update metadata and surfaces Publish validation errors", async () => {
    const user = userEvent.setup();
    mockSaveBlogPostAction.mockResolvedValue({
      ok: false,
      error: "Write some article content before publishing (or Save Draft).",
    });

    render(<BlogStudioEditor initialPost={null} />);

    await user.click(screen.getByRole("button", { name: "Post settings" }));
    const topicInput = screen.getByPlaceholderText("AI Engineering");
    await user.type(topicInput, "Systems");
    await user.click(screen.getByRole("button", { name: "Done" }));

    expect(screen.getAllByText("Systems").length).toBeGreaterThan(0);

    await user.click(screen.getByRole("button", { name: "Publish" }));
    await waitFor(() => {
      expect(
        screen.getByText(
          "Write some article content before publishing (or Save Draft)."
        )
      ).toBeInTheDocument();
    });
  });

  it("detects and restores an unsaved localStorage draft backup", async () => {
    const user = userEvent.setup();
    writeLocalDraft(null, {
      title: "Recovered Subway Note",
      excerpt: "Written offline",
      topic: "Research",
      body: "## Offline Section\n\nNever lose writing again.",
      slug: "recovered-subway-note",
      date: "2026-12",
      featured: false,
      showInNews: false,
      savedAt: Date.now() - 60_000,
    });

    render(<BlogStudioEditor initialPost={null} />);

    expect(
      await screen.findByText(/Unsaved local backup found/i)
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Restore draft" }));

    expect(
      (screen.getByLabelText("Article title") as HTMLInputElement).value
    ).toBe("Recovered Subway Note");
    expect(
      (screen.getByLabelText("Article Markdown body") as HTMLTextAreaElement)
        .value
    ).toContain("Never lose writing again.");
  });
});
