import { describe, expect, it } from "vitest";
import {
  buildOAuthCallbackUrl,
  getAdminOAuthProvider,
  isAuthorizedAdminUser,
  resolveAdminSession,
  resolveRequestOrigin,
} from "./auth";

function createMockClient(
  userEmail: string | null,
  role?: string | null
) {
  return {
    auth: {
      getUser: async () => ({
        data: {
          user: userEmail
            ? {
                email: userEmail,
                app_metadata: role === undefined ? {} : { role },
              }
            : null,
        },
      }),
    },
  };
}

describe("resolveAdminSession & isAuthorizedAdminUser", () => {
  it("returns unconfigured when client is null", async () => {
    expect(await resolveAdminSession(null)).toEqual({ status: "unconfigured" });
  });

  it("returns unauthenticated when no Supabase user is signed in", async () => {
    const client = createMockClient(null);
    expect(await resolveAdminSession(client)).toEqual({
      status: "unauthenticated",
    });
  });

  it("fails closed and rejects authenticated users without app_metadata.role === 'admin' even when ADMIN_EMAILS is unset", async () => {
    const noRoleClient = createMockClient("someone@example.com");
    expect(await resolveAdminSession(noRoleClient, {})).toEqual({
      status: "unauthorized",
      email: "someone@example.com",
    });

    const nullRoleClient = createMockClient("someone@example.com", null);
    expect(await resolveAdminSession(nullRoleClient, {})).toEqual({
      status: "unauthorized",
      email: "someone@example.com",
    });

    expect(
      isAuthorizedAdminUser({ email: "someone@example.com", app_metadata: { role: "user" } }, {})
    ).toBe(false);
  });

  it("returns authorized when a Supabase Auth user has app_metadata.role === 'admin'", async () => {
    const client = createMockClient("Guilherme.Morettti@gmail.com", "admin");
    expect(await resolveAdminSession(client, {})).toEqual({
      status: "authorized",
      email: "guilherme.morettti@gmail.com",
    });
  });

  it("rejects users not in ADMIN_EMAILS when configured even if role is admin", async () => {
    const client = createMockClient("intruder@example.com", "admin");
    expect(
      await resolveAdminSession(client, {
        ADMIN_EMAILS: "guilherme.morettti@gmail.com",
      })
    ).toEqual({
      status: "unauthorized",
      email: "intruder@example.com",
    });
  });

  it("allows admin-role users matching ADMIN_EMAILS case-insensitively", async () => {
    const client = createMockClient("Guilherme.Morettti@gmail.com", "admin");
    expect(
      await resolveAdminSession(client, {
        ADMIN_EMAILS: "guilherme.morettti@gmail.com",
      })
    ).toEqual({
      status: "authorized",
      email: "guilherme.morettti@gmail.com",
    });
  });
});

describe("OAuth helpers", () => {
  it("defaults to github provider and supports google override", () => {
    expect(getAdminOAuthProvider({})).toBe("github");
    expect(getAdminOAuthProvider({ ADMIN_OAUTH_PROVIDER: "GITHUB" })).toBe(
      "github"
    );
    expect(getAdminOAuthProvider({ ADMIN_OAUTH_PROVIDER: "google" })).toBe(
      "google"
    );
    expect(getAdminOAuthProvider({ ADMIN_OAUTH_PROVIDER: "invalid" })).toBe(
      "github"
    );
  });

  it("builds normalized OAuth callback URLs", () => {
    expect(buildOAuthCallbackUrl("https://moretti.wiki/")).toBe(
      "https://moretti.wiki/admin/auth/callback"
    );
    expect(buildOAuthCallbackUrl("http://localhost:3000")).toBe(
      "http://localhost:3000/admin/auth/callback"
    );
  });

  it("allows only trusted site/Vercel/local hosts and rejects arbitrary spoofed Host headers", () => {
    const mkHeaders = (map: Record<string, string>) => ({
      get: (k: string) => map[k.toLowerCase()] ?? null,
    });

    // Matches fallbackSiteUrl host
    expect(
      resolveRequestOrigin(
        mkHeaders({
          "x-forwarded-host": "moretti.wiki",
          "x-forwarded-proto": "https",
        }),
        "https://moretti.wiki",
        { NODE_ENV: "production" }
      )
    ).toBe("https://moretti.wiki");

    // Matches VERCEL_URL host
    expect(
      resolveRequestOrigin(
        mkHeaders({
          "x-forwarded-host": "moretti-wiki.vercel.app",
          "x-forwarded-proto": "https",
        }),
        "https://moretti.wiki",
        { NODE_ENV: "production", VERCEL_URL: "moretti-wiki.vercel.app" }
      )
    ).toBe("https://moretti-wiki.vercel.app");

    // Allows localhost in non-production
    expect(
      resolveRequestOrigin(
        mkHeaders({ host: "localhost:3000" }),
        "https://moretti.wiki",
        { NODE_ENV: "development" }
      )
    ).toBe("http://localhost:3000");

    // Rejects arbitrary external Host header poisoning
    expect(
      resolveRequestOrigin(
        mkHeaders({ "x-forwarded-host": "evil.example.com" }),
        "https://moretti.wiki",
        { NODE_ENV: "production" }
      )
    ).toBe("https://moretti.wiki");

    // Rejects malformed host injection
    expect(
      resolveRequestOrigin(
        mkHeaders({ host: "evil.com/path@moretti.wiki" }),
        "https://moretti.wiki",
        { NODE_ENV: "production" }
      )
    ).toBe("https://moretti.wiki");
  });
});
