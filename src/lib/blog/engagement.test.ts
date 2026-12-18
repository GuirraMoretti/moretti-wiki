import { describe, expect, it } from "vitest";
import {
  MAX_AUTHOR_NAME_LENGTH,
  MAX_COMMENT_LENGTH,
  extractClientIp,
  formatCommentDate,
  isCrossSiteRequest,
  isValidVoterCookie,
  validateBlogSlug,
  validateCommentInput,
} from "./engagement";
import { hashVisitorIdentity } from "./engagement-server";

describe("blog engagement helpers", () => {
  it("validates blog slugs safely", () => {
    expect(validateBlogSlug("multi-agent-rag")).toBe("multi-agent-rag");
    expect(validateBlogSlug("  post-2026  ")).toBe("post-2026");
    expect(validateBlogSlug("")).toBeNull();
    expect(validateBlogSlug("../etc/passwd")).toBeNull();
    expect(validateBlogSlug("slug with spaces")).toBeNull();
  });

  it("validates comment inputs and catches honeypot submissions", () => {
    const valid = validateCommentInput({
      authorName: "  Maria Silva  ",
      body: "Great breakdown!\r\nVery clear.",
      website: "",
    });
    expect(valid).toEqual({
      ok: true,
      honeypot: false,
      authorName: "Maria Silva",
      body: "Great breakdown!\nVery clear.",
    });

    const bot = validateCommentInput({
      authorName: "Spam Bot",
      body: "Buy now",
      website: "https://spam.example",
    });
    expect(bot).toEqual({ ok: true, honeypot: true });

    const blankName = validateCommentInput({
      authorName: "   ",
      body: "Valid body",
    });
    expect(blankName.ok).toBe(false);
    if (!blankName.ok) expect(blankName.code).toBe("invalid_name");

    const longName = validateCommentInput({
      authorName: "a".repeat(MAX_AUTHOR_NAME_LENGTH + 1),
      body: "Valid body",
    });
    expect(longName.ok).toBe(false);
    if (!longName.ok) expect(longName.code).toBe("name_too_long");

    const shortBody = validateCommentInput({
      authorName: "Ana",
      body: "!",
    });
    expect(shortBody.ok).toBe(false);
    if (!shortBody.ok) expect(shortBody.code).toBe("comment_too_short");

    const longBody = validateCommentInput({
      authorName: "Ana",
      body: "x".repeat(MAX_COMMENT_LENGTH + 1),
    });
    expect(longBody.ok).toBe(false);
    if (!longBody.ok) expect(longBody.code).toBe("comment_too_long");
  });

  it("extracts client IP prioritizing Vercel edge headers and ignoring spoofed cf-connecting-ip by default", () => {
    expect(
      extractClientIp(
        new Headers({
          "cf-connecting-ip": "203.0.113.5",
          "x-vercel-forwarded-for": "198.51.100.77",
          "x-forwarded-for": "198.51.100.1, 10.0.0.1",
        })
      )
    ).toBe("198.51.100.77");

    expect(
      extractClientIp(
        new Headers({
          "cf-connecting-ip": "203.0.113.5",
          "x-real-ip": "192.0.2.9",
        })
      )
    ).toBe("192.0.2.9");

    expect(
      extractClientIp(
        new Headers({
          "cf-connecting-ip": "203.0.113.5",
          "x-forwarded-for": "198.51.100.1, 10.0.0.1",
        }),
        { trustCfConnectingIp: true }
      )
    ).toBe("203.0.113.5");

    expect(
      extractClientIp(
        new Headers({
          "x-forwarded-for": "198.51.100.1, 10.0.0.1",
        })
      )
    ).toBe("198.51.100.1");

    expect(extractClientIp(new Headers())).toBe("unknown");
  });

  it("blocks cross-site POST requests via Sec-Fetch-Site and Origin/Host checks", () => {
    expect(
      isCrossSiteRequest(
        new Headers({
          "sec-fetch-site": "cross-site",
          origin: "https://evil.example",
          host: "moretti-wiki.vercel.app",
        })
      )
    ).toBe(true);

    expect(
      isCrossSiteRequest(
        new Headers({
          origin: "https://evil.example",
          host: "moretti-wiki.vercel.app",
        })
      )
    ).toBe(true);

    expect(
      isCrossSiteRequest(
        new Headers({
          "sec-fetch-site": "same-origin",
          origin: "https://moretti-wiki.vercel.app",
          host: "moretti-wiki.vercel.app",
        })
      )
    ).toBe(false);

    expect(
      isCrossSiteRequest(
        new Headers({
          host: "moretti-wiki.vercel.app",
        })
      )
    ).toBe(false);
  });

  it("hashes visitor identities deterministically without exposing raw values", () => {
    const h1 = hashVisitorIdentity("203.0.113.10", "ip", "test-salt");
    const h2 = hashVisitorIdentity("203.0.113.10", "ip", "test-salt");
    const h3 = hashVisitorIdentity("203.0.113.10", "voter", "test-salt");
    expect(h1).toBe(h2);
    expect(h1).toHaveLength(64);
    expect(h1).not.toBe(h3);
    expect(h1).not.toContain("203.0.113.10");
  });

  it("validates UUID voter cookies and formats comment dates", () => {
    expect(isValidVoterCookie("550e8400-e29b-41d4-a716-446655440000")).toBe(
      true
    );
    expect(isValidVoterCookie("not-a-uuid")).toBe(false);
    expect(isValidVoterCookie(undefined)).toBe(false);

    expect(formatCommentDate("2026-12-18T12:00:00Z", "en")).toContain("2026");
  });
});
