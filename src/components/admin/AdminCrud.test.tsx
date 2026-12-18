import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LocalizedField } from "./LocalizedField";
import { ProfileEditorForm } from "./ProfileEditorForm";
import { ThumbnailField } from "./ThumbnailField";
import { EMPTY_PROFILE } from "@/lib/content/types";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));

describe("Story 6 Admin CRUD components", () => {
  it("switches EN | PT | ES tabs while preserving typed values across tabs", async () => {
    const user = userEvent.setup();
    render(
      <LocalizedField
        name="title"
        label="Title"
        defaultValue={{ en: "Initial EN", pt: "Inicial PT" }}
      />
    );

    const enInput = screen.getByLabelText("Title (EN)");
    expect(enInput).toHaveValue("Initial EN");

    await user.click(screen.getByRole("tab", { name: "PT" }));
    const ptInput = screen.getByLabelText("Title (PT)");
    expect(ptInput).toHaveValue("Inicial PT");

    await user.click(screen.getByRole("tab", { name: "ES" }));
    const esInput = screen.getByLabelText("Title (ES)");
    await user.type(esInput, "Título ES");
    expect(esInput).toHaveValue("Título ES");

    // Switching back to EN preserves both EN and ES inputs in the DOM for FormData
    await user.click(screen.getByRole("tab", { name: "EN" }));
    expect(screen.getByLabelText("Title (EN)")).toHaveValue("Initial EN");
    expect(screen.getByLabelText("Title (ES)")).toHaveValue("Título ES");
  });

  it("renders ProfileEditorForm with media upload fields and identity inputs", () => {
    render(
      <ProfileEditorForm
        profile={{
          ...EMPTY_PROFILE,
          fullName: "Guilherme Lima Moretti",
          email: "guilherme.morettti@gmail.com",
          calendarUrl: "https://calendar.app.google/2ze78X6m42MeNhSL9",
        }}
        action={async () => ({ ok: true, message: "Saved" })}
      />
    );

    expect(screen.getByLabelText("Upload headshot photo")).toBeInTheDocument();
    expect(screen.getByLabelText("Upload CV PDF")).toBeInTheDocument();
    expect(screen.getByLabelText("Full Name *")).toHaveValue(
      "Guilherme Lima Moretti"
    );
    expect(screen.getByLabelText("Scheduling / Calendar URL")).toHaveValue(
      "https://calendar.app.google/2ze78X6m42MeNhSL9"
    );
    expect(screen.queryByLabelText("X (Twitter) URL")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Instagram URL")).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Save Profile" })
    ).toBeInTheDocument();
  });

  it("shows live image preview and file details when a photo is selected in ThumbnailField", async () => {
    const user = userEvent.setup();
    const originalCreate = URL.createObjectURL;
    const originalRevoke = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn().mockReturnValue("blob:mock-preview");
    URL.revokeObjectURL = vi.fn();

    try {
      render(<ThumbnailField label="Thumbnail Photo" />);

      const file = new File(["image-bytes"], "thumb.png", {
        type: "image/png",
      });
      const input = screen.getByLabelText("Thumbnail Photo");
      await user.upload(input, file);

      expect(screen.getByText("thumb.png")).toBeInTheDocument();
      const preview = screen.getByRole("img", { name: "Image preview" });
      expect(preview).toHaveAttribute("src", "blob:mock-preview");

      // Open interactive crop modal and close it cleanly
      await user.click(
        screen.getByRole("button", { name: /Edit \/ Crop Thumbnail/i })
      );
      expect(screen.getByRole("dialog")).toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: "Cancel" }));
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

      await user.click(
        screen.getByRole("button", { name: /Clear selection/i })
      );
      expect(screen.queryByText("thumb.png")).not.toBeInTheDocument();
    } finally {
      URL.createObjectURL = originalCreate;
      URL.revokeObjectURL = originalRevoke;
    }
  });
});
