import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { AdminBlogComment } from "@/lib/blog/engagement";
import { CommentsManager } from "./CommentsManager";

const COMMENTS: AdminBlogComment[] = [
  {
    id: "11111111-1111-1111-1111-111111111111",
    entrySlug: "multi-agent-rag",
    authorName: "Pending Reader",
    body: "Please approve this thoughtful note.",
    status: "pending",
    createdAt: "2026-12-18T12:10:00Z",
  },
  {
    id: "22222222-2222-2222-2222-222222222222",
    entrySlug: "product-ops-maturity",
    authorName: "Approved Reader",
    body: "Already live on the site.",
    status: "approved",
    createdAt: "2026-12-17T10:00:00Z",
  },
];

describe("CommentsManager", () => {
  it("defaults to Pending tab when pending items exist and supports Approve, Hide, and Delete", async () => {
    const user = userEvent.setup();
    const onApprove = vi.fn(async () => ({
      ok: true as const,
      message: "Comment approved and published.",
    }));
    const onUnapprove = vi.fn(async () => ({
      ok: true as const,
      message: "Comment moved back to pending.",
    }));
    const onDelete = vi.fn(async () => ({
      ok: true as const,
      message: "Comment deleted.",
    }));

    render(
      <CommentsManager
        initialComments={COMMENTS}
        onApprove={onApprove}
        onUnapprove={onUnapprove}
        onDelete={onDelete}
      />
    );

    // Defaults to Pending tab
    expect(
      screen.getByText("Please approve this thoughtful note.")
    ).toBeInTheDocument();
    expect(screen.queryByText("Already live on the site.")).toBeNull();

    // Approve pending comment
    await user.click(screen.getByRole("button", { name: "Approve" }));
    await waitFor(() => {
      expect(onApprove).toHaveBeenCalledWith(COMMENTS[0].id);
      expect(
        screen.getByText("No comments awaiting moderation.")
      ).toBeInTheDocument();
    });

    // Switch to Approved tab — both are now approved
    await user.click(screen.getByRole("tab", { name: /Approved/i }));
    expect(
      screen.getByText("Please approve this thoughtful note.")
    ).toBeInTheDocument();
    expect(screen.getByText("Already live on the site.")).toBeInTheDocument();

    // Hide the first approved comment
    const hideButtons = screen.getAllByRole("button", { name: "Hide" });
    await user.click(hideButtons[0]);
    await waitFor(() => {
      expect(onUnapprove).toHaveBeenCalledWith(COMMENTS[0].id);
    });

    // Delete the remaining approved comment
    await user.click(screen.getByRole("button", { name: "Delete" }));
    await waitFor(() => {
      expect(onDelete).toHaveBeenCalledWith(COMMENTS[1].id);
      expect(screen.queryByText("Already live on the site.")).toBeNull();
    });
  });
});
