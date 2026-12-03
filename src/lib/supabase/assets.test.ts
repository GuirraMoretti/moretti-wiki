import { describe, expect, it } from "vitest";
import { toPublicAssetUrl } from "./assets";

describe("toPublicAssetUrl", () => {
  it("converts Supabase public storage URLs and bucket paths to /api/assets proxy paths", () => {
    expect(
      toPublicAssetUrl(
        "https://abc.supabase.co/storage/v1/object/public/site-assets/projects/demo.png"
      )
    ).toBe("/api/assets/projects/demo.png");

    expect(toPublicAssetUrl("honors/award-123.jpg")).toBe(
      "/api/assets/honors/award-123.jpg"
    );
  });

  it("preserves local root paths and returns null for empty values", () => {
    expect(toPublicAssetUrl("/images/local.jpg")).toBe("/images/local.jpg");
    expect(toPublicAssetUrl("")).toBeNull();
    expect(toPublicAssetUrl(null)).toBeNull();
  });
});
