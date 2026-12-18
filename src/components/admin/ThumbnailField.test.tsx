import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThumbnailField } from "./ThumbnailField";

describe("ThumbnailField (Story 15 — Edit/Crop existing thumbnail as primary action)", () => {
  it("renders Edit / Crop Thumbnail as primary action and Upload new photo as secondary action when editing an existing image", async () => {
    const user = userEvent.setup();

    render(
      <ThumbnailField currentImageUrl="https://example.supabase.co/storage/v1/object/public/site-assets/entries/cover.jpg" />
    );

    const cropBtn = screen.getByRole("button", {
      name: /Edit \/ Crop Thumbnail/i,
    });
    const uploadBtn = screen.getByRole("button", {
      name: /Upload new photo/i,
    });

    expect(cropBtn).toBeInTheDocument();
    expect(uploadBtn).toBeInTheDocument();

    // Clicking Edit / Crop Thumbnail opens ImageCropModal directly on the proxied image without re-uploading
    await user.click(cropBtn);

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByAltText("Crop preview")).toHaveAttribute(
      "src",
      "/api/assets/entries/cover.jpg"
    );

    // Cancel closes the modal without clearing the saved thumbnail
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByAltText("Image preview")).toHaveAttribute(
      "src",
      "/api/assets/entries/cover.jpg"
    );
  });

  it("renders the drag-and-drop upload zone when no image exists yet", () => {
    render(<ThumbnailField currentImageUrl={null} />);

    expect(
      screen.getByText(/Drag & drop a photo here, or click to browse/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Edit \/ Crop Thumbnail/i })
    ).not.toBeInTheDocument();
  });

  it("keeps PDF upload mode unaffected", () => {
    render(
      <ThumbnailField
        kind="pdf"
        accept="application/pdf"
        currentImageUrl="https://example.supabase.co/storage/v1/object/public/site-assets/cv.pdf"
      />
    );

    expect(screen.getByRole("link", { name: /View current CV PDF/i })).toHaveAttribute(
      "href",
      "/resume.pdf"
    );
    expect(
      screen.queryByRole("button", { name: /Edit \/ Crop Thumbnail/i })
    ).not.toBeInTheDocument();
  });

  it("saves non-destructive focal framing (x, y, zoom) in framingMode='frame' without replacing the original file", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <ThumbnailField
        framingMode="frame"
        currentImageUrl="https://example.supabase.co/storage/v1/object/public/site-assets/entries/award.jpg"
        initialFrame={{ x: 50, y: 20, zoom: 1.4 }}
      />
    );

    // Preview applies object-position and scale from initialFrame
    const previewImg = screen.getByAltText("Image preview");
    expect(previewImg).toHaveStyle({ objectPosition: "50% 20%" });

    // Hidden form inputs carry the focal frame metadata
    expect(
      container.querySelector('input[name="thumbnail_frame_x"]')
    ).toHaveValue("50");
    expect(
      container.querySelector('input[name="thumbnail_frame_y"]')
    ).toHaveValue("20");
    expect(
      container.querySelector('input[name="thumbnail_frame_zoom"]')
    ).toHaveValue("1.4");

    // Opening modal shows non-destructive "Frame Thumbnail" + "Save Framing"
    await user.click(
      screen.getByRole("button", { name: /Edit \/ Crop Thumbnail/i })
    );
    expect(screen.getByText("Frame Thumbnail")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Save Framing" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("removes an existing photo via a Remove photo button (no checkbox) with one-click Undo", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <ThumbnailField currentImageUrl="https://example.supabase.co/storage/v1/object/public/site-assets/entries/cover.jpg" />
    );

    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Remove photo/i }));

    expect(screen.queryByAltText("Image preview")).not.toBeInTheDocument();
    expect(
      container.querySelector('input[name="remove_image"]')
    ).toHaveValue("on");
    expect(
      screen.getByText(/Current photo will be removed when you save/i)
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Undo/i }));
    expect(screen.getByAltText("Image preview")).toBeInTheDocument();
    expect(
      container.querySelector('input[name="remove_image"]')
    ).not.toBeInTheDocument();
  });
});
