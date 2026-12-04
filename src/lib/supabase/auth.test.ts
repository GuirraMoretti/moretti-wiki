import { describe, expect, it } from "vitest";
import { resolveAdminSession } from "./auth";

function createMockClient(userEmail: string | null) {
  return {
    auth: {
      getUser: async () => ({
        data: {
          user: userEmail ? { email: userEmail } : null,
        },
      }),
    },
  };
}

describe("resolveAdminSession", () => {
  it("returns unconfigured when client is null", async () => {
    expect(await resolveAdminSession(null)).toEqual({ status: "unconfigured" });
  });

  it("returns unauthenticated when no Supabase user is signed in", async () => {
    const client = createMockClient(null);
    expect(await resolveAdminSession(client)).toEqual({
      status: "unauthenticated",
    });
  });

  it("returns authorized when a Supabase Auth user is signed in", async () => {
    const client = createMockClient("Guilherme.Morettti@gmail.com");
    expect(await resolveAdminSession(client, {})).toEqual({
      status: "authorized",
      email: "guilherme.morettti@gmail.com",
    });
  });

  it("rejects users not in ADMIN_EMAILS when configured", async () => {
    const client = createMockClient("intruder@example.com");
    expect(
      await resolveAdminSession(client, {
        ADMIN_EMAILS: "guilherme.morettti@gmail.com",
      })
    ).toEqual({
      status: "unauthorized",
      email: "intruder@example.com",
    });
  });

  it("allows users matching ADMIN_EMAILS case-insensitively", async () => {
    const client = createMockClient("Guilherme.Morettti@gmail.com");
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
