import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { AdminLoginForm } from "./AdminLoginForm";
import { AdminShell } from "./AdminShell";

vi.mock("next/navigation", () => ({
  usePathname: () => "/admin/projects",
}));

describe("AdminLoginForm & AdminShell", () => {
  it("renders email/password inputs and displays initial error banner", () => {
    render(
      <AdminLoginForm
        action={async () => ({ error: null })}
        isConfigured={true}
        initialError="Invalid email or password."
      />
    );

    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sign in" })).toBeEnabled();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Invalid email or password."
    );
  });

  it("shows configuration warning and disables submit when Supabase is unconfigured", () => {
    render(
      <AdminLoginForm
        action={async () => ({ error: null })}
        isConfigured={false}
      />
    );

    expect(screen.getByRole("alert")).toHaveTextContent(
      /NEXT_PUBLIC_SUPABASE_URL/
    );
    expect(screen.getByRole("button", { name: "Sign in" })).toBeDisabled();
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
      screen.getByRole("link", { name: "Projects" })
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
