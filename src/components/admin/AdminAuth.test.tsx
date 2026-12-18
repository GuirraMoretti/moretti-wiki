import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { AdminLoginForm } from "./AdminLoginForm";
import { AdminShell } from "./AdminShell";

vi.mock("next/navigation", () => ({
  usePathname: () => "/admin/feed",
}));

describe("AdminLoginForm & AdminShell", () => {
  it("renders passwordless GitHub OAuth button by default, omits email/password inputs and hardcoded email, and displays error banner", () => {
    const { container } = render(
      <AdminLoginForm
        action={async () => ({ error: null })}
        isConfigured={true}
        initialError="This account is not authorized to access the admin panel."
      />
    );

    expect(screen.queryByLabelText("Email")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Password")).not.toBeInTheDocument();
    expect(container.textContent).not.toContain("guilherme.morettti@gmail.com");
    expect(
      screen.getByRole("button", { name: "Continue with GitHub" })
    ).toBeEnabled();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "This account is not authorized to access the admin panel."
    );
  });

  it("supports Google OAuth provider label when configured", () => {
    render(
      <AdminLoginForm
        action={async () => ({ error: null })}
        provider="google"
        isConfigured={true}
      />
    );

    expect(
      screen.getByRole("button", { name: "Continue with Google" })
    ).toBeEnabled();
  });

  it("shows configuration warning and disables OAuth submit when Supabase is unconfigured", () => {
    render(
      <AdminLoginForm
        action={async () => ({ error: null })}
        isConfigured={false}
      />
    );

    expect(screen.getByRole("alert")).toHaveTextContent(
      /NEXT_PUBLIC_SUPABASE_URL/
    );
    expect(
      screen.getByRole("button", { name: "Continue with GitHub" })
    ).toBeDisabled();
  });

  it("renders AdminShell navigation, active highlight, admin email, and sign-out button", () => {
    render(
      <AdminShell
        email="guilherme.morettti@gmail.com"
        signOutAction={async () => {}}
      >
        <div>Admin content</div>
      </AdminShell>
    );

    expect(screen.getByText("guilherme.morettti@gmail.com")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Feed" })
    ).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "View Site" })).toHaveAttribute(
      "href",
      "/en"
    );
    expect(
      screen.getByRole("button", { name: "Sign out" })
    ).toBeInTheDocument();
  });
});
