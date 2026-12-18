import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { EMPTY_PROFILE, type BlogPost, type SiteProfile } from "@/lib/content/types";
import { BlogBoard } from "./BlogBoard";
import { ArticleFocusReader } from "./ArticleFocusReader";

const TEST_PROFILE: SiteProfile = {
  ...EMPTY_PROFILE,
  fullName: "Guilherme Lima Moretti",
  email: "guilherme.moretti@alu.ufc.br",
  githubUrl: "https://github.com/GuirraMoretti",
  linkedinUrl: "https://www.linkedin.com/in/guimoretti",
};

const POSTS: BlogPost[] = [
  {
    id: "p1",
    slug: "multi-agent-rag",
    date: "2026-12-18",
    topic: { en: "AI", pt: "IA" },
    title: { en: "Multi-Agent RAG in Practice" },
    excerpt: { en: "Routing and verification for reliable retrieval." },
    body: {
      en: [
        "Intro paragraph with **bold** and `inline-code`.",
        "",
        "## Architecture",
        "",
        "> Treat retrieval as a verifiable contract.",
        "",
        "![Architecture diagram](/api/assets/entries/diagram.png)",
        "",
        "```ts",
        "export const ok = true;",
        "```",
        "",
        "| Stage | Guard |",
        "| --- | --- |",
        "| Router | Enum |",
        "",
        "[External docs](https://example.com) and [bad](javascript:alert(1))",
        "",
        "<script>window.__xss=true</script>",
      ].join("\n"),
    },
    featured: true,
    imageUrl: "/api/assets/entries/cover.jpg",
    relatedLinks: [{ label: "REIC Paper", url: "https://doi.org/10.5753/reic.2026.7184" }],
    published: true,
  },
  {
    id: "p2",
    slug: "product-ops-maturity",
    date: "2026-11-10",
    topic: { en: "Product Ops", pt: "Product Ops" },
    title: { en: "Product Operations Maturity" },
    excerpt: { en: "Building repeatable feedback loops." },
    body: { en: "Plain body without cover image." },
    featured: false,
    imageUrl: null,
    published: true,
  },
];

describe("BlogBoard", () => {
  it("renders articles with left thumbnails, featured badge, topic filters, and Ctrl+K live search", async () => {
    const user = userEvent.setup();
    render(
      <BlogBoard locale="en" posts={POSTS} dictionary={getDictionary("en")} />
    );

    expect(
      screen.getByRole("link", { name: /Multi-Agent RAG in Practice/i })
    ).toHaveAttribute("href", "/en/blog/multi-agent-rag");
    expect(screen.getByText("featured")).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "Multi-Agent RAG in Practice" })
    ).toHaveAttribute("src", "/api/assets/entries/cover.jpg");

    // Topic filter
    await user.click(screen.getByRole("button", { name: "Product Ops" }));
    expect(screen.queryByText("Multi-Agent RAG in Practice")).toBeNull();
    expect(screen.getByText("Product Operations Maturity")).toBeInTheDocument();

    // Reset to All and search via Ctrl+K
    await user.click(screen.getByRole("button", { name: "All" }));
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    const search = screen.getByRole("searchbox", { name: "Search articles..." });
    expect(document.activeElement).toBe(search);

    await user.type(search, "nonexistent-query");
    expect(
      screen.getByText("No articles matched your search or filter.")
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(screen.getByText("Multi-Agent RAG in Practice")).toBeInTheDocument();
  });

  it("renders clean empty state when no posts exist", () => {
    render(<BlogBoard locale="en" posts={[]} dictionary={getDictionary("en")} />);
    expect(screen.getByText("No articles published yet.")).toBeInTheDocument();
  });
});

describe("ArticleFocusReader & EditorialMarkdown", () => {
  it("renders Focus Mode cover hero, reading theme toggle, code copy, image zoom lightbox, and escapes XSS", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn(async () => {});
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    const { container } = render(
      <ArticleFocusReader
        locale="en"
        post={POSTS[0]}
        profile={TEST_PROFILE}
        dictionary={getDictionary("en")}
      />
    );

    // Top bar Back to blog + Light/Dark toggle
    expect(
      screen.getByRole("link", { name: /Back to blog/i })
    ).toHaveAttribute("href", "/en/blog");

    const themeBtn = screen.getByRole("button", {
      name: "Toggle reading theme",
    });
    expect(themeBtn).toHaveAttribute("aria-pressed", "false");
    await user.click(themeBtn);
    expect(themeBtn).toHaveAttribute("aria-pressed", "true");

    // Markdown constructs: heading, blockquote, table, external link
    expect(
      screen.getByRole("heading", { level: 2, name: "Architecture" })
    ).toHaveAttribute("id", "architecture");
    expect(
      screen.getByText(/Treat retrieval as a verifiable contract/i)
    ).toBeInTheDocument();
    expect(screen.getByRole("table")).toBeInTheDocument();
    const extLink = screen.getByRole("link", { name: "External docs" });
    expect(extLink).toHaveAttribute("target", "_blank");
    expect(extLink).toHaveAttribute("rel", "noopener noreferrer");

    // XSS protections: no <script> tag injected and javascript: link neutralized
    expect(container.querySelector("script")).toBeNull();
    expect(screen.queryByRole("link", { name: "bad" })).toBeNull();

    // Code copy button
    await user.click(screen.getByRole("button", { name: "Copy" }));
    expect(writeText).toHaveBeenCalledWith("export const ok = true;");
    expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument();

    // Click-to-zoom lightbox + Escape close
    await user.click(
      screen.getByRole("button", { name: /Architecture diagram/i })
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();

    // Related link + author signature
    expect(screen.getByRole("link", { name: "REIC Paper" })).toHaveAttribute(
      "href",
      "https://doi.org/10.5753/reic.2026.7184"
    );
  });

  it("renders classic 720px typographic header fallback when article has no cover image", () => {
    render(
      <ArticleFocusReader
        locale="en"
        post={POSTS[1]}
        profile={TEST_PROFILE}
        dictionary={getDictionary("en")}
      />
    );

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Product Operations Maturity",
      })
    ).toBeInTheDocument();
    expect(screen.queryByRole("img")).toBeNull();
  });
});
