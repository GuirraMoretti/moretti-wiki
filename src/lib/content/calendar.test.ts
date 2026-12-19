import { describe, expect, it } from "vitest";
import { resolveCalendarRedirectUrl } from "./calendar";

describe("resolveCalendarRedirectUrl", () => {
  it("uses the calendar URL configured in the admin profile", () => {
    expect(
      resolveCalendarRedirectUrl({ calendarUrl: "https://cal.example.com/me" })
    ).toBe("https://cal.example.com/me");
  });

  it("returns null when the admin link is unset, null or blank", () => {
    expect(resolveCalendarRedirectUrl({})).toBeNull();
    expect(resolveCalendarRedirectUrl({ calendarUrl: null })).toBeNull();
    expect(resolveCalendarRedirectUrl({ calendarUrl: "   " })).toBeNull();
  });

  it("returns null for non-https or malformed URLs", () => {
    expect(
      resolveCalendarRedirectUrl({ calendarUrl: "javascript:alert(1)" })
    ).toBeNull();
    expect(
      resolveCalendarRedirectUrl({ calendarUrl: "http://cal.example.com" })
    ).toBeNull();
    expect(resolveCalendarRedirectUrl({ calendarUrl: "not a url" })).toBeNull();
  });
});
