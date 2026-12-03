import { describe, expect, it } from "vitest";
import { getSupabaseEnv, isSupabaseConfigured } from "./env";

describe("Supabase env detection", () => {
  it("returns null and false when env vars are missing or blank", () => {
    expect(getSupabaseEnv({})).toBeNull();
    expect(isSupabaseConfigured({})).toBe(false);
    expect(
      isSupabaseConfigured({
        NEXT_PUBLIC_SUPABASE_URL: "  ",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "abc",
      })
    ).toBe(false);
  });

  it("returns trimmed url and anonKey when configured", () => {
    const env = {
      NEXT_PUBLIC_SUPABASE_URL: " https://demo.supabase.co ",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: " anon-key-123 ",
    };

    expect(isSupabaseConfigured(env)).toBe(true);
    expect(getSupabaseEnv(env)).toEqual({
      url: "https://demo.supabase.co",
      anonKey: "anon-key-123",
    });
  });
});
