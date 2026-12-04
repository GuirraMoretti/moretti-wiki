import { describe, expect, it } from "vitest";
import { resolveTrustedStorageUrl, toPublicAssetUrl } from "./assets";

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

describe("resolveTrustedStorageUrl", () => {
  const supabaseUrl = "https://abc.supabase.co";

  it("allows only URLs or relative paths within the configured Supabase site-assets bucket", () => {
    expect(
      resolveTrustedStorageUrl(
        "https://abc.supabase.co/storage/v1/object/public/site-assets/profile/headshot.jpg",
        supabaseUrl
      )
    ).toBe(
      "https://abc.supabase.co/storage/v1/object/public/site-assets/profile/headshot.jpg"
    );

    expect(
      resolveTrustedStorageUrl("profile/cv-123.pdf", supabaseUrl)
    ).toBe(
      "https://abc.supabase.co/storage/v1/object/public/site-assets/profile/cv-123.pdf"
    );

    expect(
      resolveTrustedStorageUrl("/api/assets/profile/headshot.png", supabaseUrl)
    ).toBe(
      "https://abc.supabase.co/storage/v1/object/public/site-assets/profile/headshot.png"
    );
  });

  it("rejects arbitrary external hosts and non-storage URLs to prevent SSRF", () => {
    expect(
      resolveTrustedStorageUrl("https://evil.example.com/payload.jpg", supabaseUrl)
    ).toBeNull();
    expect(
      resolveTrustedStorageUrl("http://169.254.169.254/latest/meta-data/", supabaseUrl)
    ).toBeNull();
    expect(
      resolveTrustedStorageUrl("https://other.supabase.co/storage/v1/object/public/site-assets/a.jpg", supabaseUrl)
    ).toBeNull();
  });
});
