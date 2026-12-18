import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { ArticleEngagement } from "./ArticleEngagement";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("ArticleEngagement", () => {
  it("loads thumbs-up count and approved comments, toggles like, and renders plain text safely", async () => {
    const user = userEvent.setup();

    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(
      async (input, init) => {
        const url = String(input);
        if (url.endsWith("/reactions") && (!init || init.method !== "POST")) {
          return new Response(
            JSON.stringify({ count: 7, liked: false, configured: true }),
            { status: 200 }
          );
        }
        if (url.endsWith("/reactions") && init?.method === "POST") {
          return new Response(
            JSON.stringify({ count: 8, liked: true, configured: true }),
            { status: 200 }
          );
        }
        if (url.endsWith("/comments") && (!init || init.method !== "POST")) {
          return new Response(
            JSON.stringify({
              comments: [
                {
                  id: "c1",
                  entrySlug: "multi-agent-rag",
                  authorName: "Ada Lovelace",
                  body: "<script>alert(1)</script> Clean essay!",
                  createdAt: "2026-12-18T12:00:00Z",
                },
              ],
              configured: true,
            }),
            { status: 200 }
          );
        }
        return new Response("{}", { status: 404 });
      }
    );

    const { container } = render(
      <ArticleEngagement
        slug="multi-agent-rag"
        locale="en"
        dark={false}
        dictionary={getDictionary("en")}
      />
    );

    expect(
      screen.getByRole("heading", {
        name: "Got any thoughts on reading? Share them below!",
      })
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("Ada Lovelace")).toBeInTheDocument();
      expect(screen.getByText("7")).toBeInTheDocument();
    });

    // XSS payload rendered strictly as escaped text
    expect(container.querySelector("script")).toBeNull();
    expect(
      screen.getByText("<script>alert(1)</script> Clean essay!")
    ).toBeInTheDocument();

    // Only Thumbs Up button exists (no Thumbs Down)
    const thumbsBtn = screen.getByRole("button", { name: "Thumbs up" });
    expect(thumbsBtn).toHaveAttribute("aria-pressed", "false");
    await user.click(thumbsBtn);

    await waitFor(() => {
      expect(thumbsBtn).toHaveAttribute("aria-pressed", "true");
      expect(screen.getByText("8")).toBeInTheDocument();
    });
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/blog/multi-agent-rag/reactions",
      expect.objectContaining({ method: "POST" })
    );
  });

  it("handles auto-approved comments, rate-limited pending moderation, and 429 flood errors", async () => {
    const user = userEvent.setup();
    let postAttempt = 0;

    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.endsWith("/reactions")) {
        return new Response(JSON.stringify({ count: 0, liked: false }), {
          status: 200,
        });
      }
      if (url.endsWith("/comments") && init?.method === "POST") {
        postAttempt++;
        if (postAttempt === 1) {
          return new Response(
            JSON.stringify({
              status: "approved",
              comment: {
                id: "c-new",
                entrySlug: "multi-agent-rag",
                authorName: "Guilherme",
                body: "First comment goes live immediately.",
                createdAt: "2026-12-18T12:05:00Z",
              },
            }),
            { status: 201 }
          );
        }
        if (postAttempt === 2) {
          return new Response(JSON.stringify({ status: "pending" }), {
            status: 201,
          });
        }
        return new Response(
          JSON.stringify({ code: "rate_limited", error: "Too many" }),
          { status: 429 }
        );
      }
      return new Response(JSON.stringify({ comments: [] }), { status: 200 });
    });

    render(
      <ArticleEngagement
        slug="multi-agent-rag"
        locale="en"
        dark={true}
        dictionary={getDictionary("en")}
      />
    );

    const nameInput = screen.getByPlaceholderText("Your name");
    const bodyInput = screen.getByPlaceholderText(
      "Share a thought, question, or counterexample..."
    );
    const submitBtn = screen.getByRole("button", { name: "Post comment" });

    // 1. Auto-approved comment appears immediately
    await user.type(nameInput, "Guilherme");
    await user.type(bodyInput, "First comment goes live immediately.");
    await user.click(submitBtn);

    await waitFor(() => {
      expect(
        screen.getByText("First comment goes live immediately.")
      ).toBeInTheDocument();
      expect(
        screen.getByText("Thanks! Your comment is live.")
      ).toBeInTheDocument();
    });

    // 2. 4th/hour comment queued for moderation
    await user.type(nameInput, "Visitor 4");
    await user.type(bodyInput, "Queued for review.");
    await user.click(submitBtn);

    await waitFor(() => {
      expect(
        screen.getByText(
          "Thanks! Your comment has been received and is awaiting moderation."
        )
      ).toBeInTheDocument();
    });
    expect(screen.queryByText("Queued for review.")).toBeNull();

    // 3. Per-IP 429 rate limit alert
    await user.type(nameInput, "Flood User");
    await user.type(bodyInput, "Too fast.");
    await user.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        /posted several comments recently/i
      );
    });
  });
});
