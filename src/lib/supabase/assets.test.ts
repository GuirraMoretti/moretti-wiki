import { describe, expect, it } from "vitest";
import {
  extractStorageObjectPath,
  resolveTrustedStorageUrl,
  toPublicAssetUrl,
  validateAssetProxySegments,
} from "./assets";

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

  it("preserves local root paths, rejects protocol-relative and SVG data URIs, and returns null for empty values", () => {
    expect(toPublicAssetUrl("/images/local.jpg")).toBe("/images/local.jpg");
    expect(toPublicAssetUrl("//evil.example.com/a.jpg")).toBeNull();
    expect(
      toPublicAssetUrl("data:image/svg+xml,<svg onload=alert(1)>")
    ).toBeNull();
    expect(toPublicAssetUrl("")).toBeNull();
    expect(toPublicAssetUrl(null)).toBeNull();
  });
});

describe("validateAssetProxySegments", () => {
  it("accepts canonical paths inside allowed asset folders", () => {
    expect(validateAssetProxySegments(["entries", "photo-123.jpg"])).toEqual([
      "entries",
      "photo-123.jpg",
    ]);
    expect(validateAssetProxySegments(["profile", "cv-123.pdf"])).toEqual([
      "profile",
      "cv-123.pdf",
    ]);
    expect(validateAssetProxySegments(["signature", "photo.jpg"])).toEqual([
      "signature",
      "photo.jpg",
    ]);
  });

  it("rejects dot segments, backslashes, unknown top-level folders, and malformed characters fail-closed", () => {
    expect(validateAssetProxySegments(["nonce\\x", "entries", "a.jpg"])).toBeNull();
    expect(validateAssetProxySegments(["entries", "..", "secret.pdf"])).toBeNull();
    expect(validateAssetProxySegments(["entries", "."])).toBeNull();
    expect(validateAssetProxySegments(["unknown-folder", "a.jpg"])).toBeNull();
    expect(validateAssetProxySegments(["entries"])).toBeNull();
    expect(validateAssetProxySegments(["entries", "a/b.jpg"])).toBeNull();
  });
});

describe("extractStorageObjectPath & resolveTrustedStorageUrl", () => {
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

    expect(
      extractStorageObjectPath(
        "https://abc.supabase.co/storage/v1/object/public/site-assets/entries/cover-1.webp"
      )
    ).toBe("entries/cover-1.webp");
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

  it("rejects percent-encoded traversal (%2e%2e) and malformed percent encodings without throwing URIError", () => {
    expect(
      resolveTrustedStorageUrl("/api/assets/%2e%2e/other-bucket/secret.pdf", supabaseUrl)
    ).toBeNull();
    expect(
      resolveTrustedStorageUrl("/api/assets/profile/.%2e/%2e./auth/v1/settings", supabaseUrl)
    ).toBeNull();
    expect(
      resolveTrustedStorageUrl("/api/assets/entries/a%2fb.jpg", supabaseUrl)
    ).toBeNull();
    expect(
      resolveTrustedStorageUrl("/api/assets/profile/cv-100%.pdf", supabaseUrl)
    ).toBeNull();
  });
});
