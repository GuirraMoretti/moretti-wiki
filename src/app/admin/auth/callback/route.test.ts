import { describe, expect, it, vi } from "vitest";
import {
  resolveOAuthCallbackRedirect,
  type OAuthCallbackClient,
} from "@/lib/supabase/auth";

function createCallbackClient(options: {
  email?: string | null;
  role?: string | null;
  exchangeError?: string | null;
}): { client: OAuthCallbackClient; signOut: ReturnType<typeof vi.fn> } {
  const signOut = vi.fn(async () => ({ error: null }));
  const client: OAuthCallbackClient = {
    auth: {
      exchangeCodeForSession: vi.fn(async () => ({
        data: {
          user: options.email
            ? {
                email: options.email,
                app_metadata:
                  options.role !== undefined ? { role: options.role } : {},
              }
            : null,
        },
        error: options.exchangeError ? { message: options.exchangeError } : null,
      })),
      signOut,
    },
  };
  return { client, signOut };
}

describe("resolveOAuthCallbackRedirect", () => {
  it("redirects to /admin when code exchange succeeds for an authorized admin", async () => {
    const { client, signOut } = createCallbackClient({
      email: "admin@example.com",
      role: "admin",
    });

    const target = await resolveOAuthCallbackRedirect(
      new URLSearchParams("code=valid-pkce-code"),
      client,
      { ADMIN_EMAILS: "admin@example.com" }
    );

    expect(target).toBe("/admin");
    expect(signOut).not.toHaveBeenCalled();
  });

  it("signs out immediately and redirects to unauthorized when OAuth user lacks admin role even if ADMIN_EMAILS is unset", async () => {
    const { client, signOut } = createCallbackClient({
      email: "random-oauth-user@gmail.com",
    });

    const target = await resolveOAuthCallbackRedirect(
      new URLSearchParams("code=valid-pkce-code"),
      client,
      {}
    );

    expect(signOut).toHaveBeenCalledTimes(1);
    expect(target).toBe("/admin/login?error=unauthorized");
  });

  it("signs out immediately and redirects to unauthorized when OAuth user is not allowed", async () => {
    const { client, signOut } = createCallbackClient({
      email: "intruder@example.com",
      role: "admin",
    });

    const target = await resolveOAuthCallbackRedirect(
      new URLSearchParams("code=valid-pkce-code"),
      client,
      { ADMIN_EMAILS: "admin@example.com" }
    );

    expect(signOut).toHaveBeenCalledTimes(1);
    expect(target).toBe("/admin/login?error=unauthorized");
  });

  it("redirects to oauth_denied when provider returns error param", async () => {
    const { client } = createCallbackClient({ email: "admin@example.com" });

    const target = await resolveOAuthCallbackRedirect(
      new URLSearchParams("error=access_denied&error_description=Signups+disabled"),
      client
    );

    expect(target).toBe("/admin/login?error=oauth_denied");
  });

  it("redirects to oauth_failed when code is missing or exchange fails", async () => {
    const { client } = createCallbackClient({ email: "admin@example.com" });
    expect(
      await resolveOAuthCallbackRedirect(new URLSearchParams(""), client)
    ).toBe("/admin/login?error=oauth_failed");

    const { client: failingClient } = createCallbackClient({
      exchangeError: "invalid grant",
    });
    expect(
      await resolveOAuthCallbackRedirect(
        new URLSearchParams("code=expired"),
        failingClient
      )
    ).toBe("/admin/login?error=oauth_failed");
  });

  it("redirects cleanly to /admin/login when Supabase is unconfigured", async () => {
    expect(
      await resolveOAuthCallbackRedirect(
        new URLSearchParams("code=anything"),
        null
      )
    ).toBe("/admin/login");
  });
});
