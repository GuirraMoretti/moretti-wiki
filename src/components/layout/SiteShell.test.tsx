import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { EMPTY_PROFILE } from "@/lib/content/types";
import { SiteShell } from "./SiteShell";

let mockPathname = "/en/research";

vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
}));

describe("SiteShell, SiteHeader, LanguageSwitcher & SiteFooter", () => {
  beforeEach(() => {
    mockPathname = "/en/research";
  });

  it("renders site name, headline, 6 active nav items (including Blog), and active route highlight in EN", () => {
    render(
      <SiteShell locale="en">
        <div>Test Page</div>
      </SiteShell>
    );

    expect(screen.getAllByText("Guilherme Moretti").length).toBeGreaterThan(0);
    expect(
      screen.getAllByText("Product Ops / AI Builder + Research").length
    ).toBeGreaterThan(0);

    const nav = screen.getByRole("navigation", { name: "Primary navigation" });
    const links = within(nav).getAllByRole("link");
    expect(links.map((l) => l.textContent)).toEqual([
      "Home",
      "About",
      "Blog",
      "Research",
      "Updates",
      "CV",
    ]);

    const activeLink = within(nav).getByRole("link", { name: "Research" });
    expect(activeLink).toHaveAttribute("aria-current", "page");
    expect(
      within(nav).getByRole("link", { name: "Home" })
    ).not.toHaveAttribute("aria-current");
  });

  it("localizes navigation labels for PT and ES", () => {
    mockPathname = "/pt/research";
    const { rerender } = render(
      <SiteShell locale="pt">
        <div>PT Page</div>
      </SiteShell>
    );

    const ptNav = screen.getByRole("navigation", {
      name: "Navegação principal",
    });
    expect(
      within(ptNav).getByRole("link", { name: "Pesquisa" })
    ).toHaveAttribute("aria-current", "page");

    mockPathname = "/es/news";
    rerender(
      <SiteShell locale="es">
        <div>ES Page</div>
      </SiteShell>
    );

    const esNav = screen.getByRole("navigation", {
      name: "Navegación principal",
    });
    expect(
      within(esNav).getByRole("link", { name: "Actualizaciones" })
    ).toHaveAttribute("aria-current", "page");
  });

  it("hides language switcher when only a single locale is active", () => {
    mockPathname = "/en/projects";
    render(
      <SiteShell locale="en">
        <div>Projects</div>
      </SiteShell>
    );

    expect(
      screen.queryByRole("group", { name: "Language switcher" })
    ).toBeNull();
  });

  it("toggles mobile menu open and closed and closes on link click", async () => {
    const user = userEvent.setup();
    render(
      <SiteShell locale="en">
        <div>Content</div>
      </SiteShell>
    );

    const toggleButton = screen.getByRole("button", {
      name: "Open navigation menu",
    });
    expect(toggleButton).toHaveAttribute("aria-expanded", "false");

    await user.click(toggleButton);
    expect(toggleButton).toHaveAttribute("aria-expanded", "true");

    const mobileNav = document.getElementById("mobile-nav-menu");
    expect(mobileNav).not.toBeNull();
    expect(within(mobileNav!).getAllByRole("listitem")).toHaveLength(6);

    await user.click(within(mobileNav!).getByRole("link", { name: "About" }));
    expect(toggleButton).toHaveAttribute("aria-expanded", "false");
  });

  it("renders live edited profile headline and social links on desktop and mobile", () => {
    render(
      <SiteShell
        locale="en"
        profile={{
          ...EMPTY_PROFILE,
          email: "guilherme.morettti@gmail.com",
          linkedinUrl: "https://www.linkedin.com/in/guimoretti",
          githubUrl: "https://github.com/GuirraMoretti",
          orcidUrl: "https://orcid.org/0009-0008-5660-810X",
          scholarUrl: "https://scholar.google.com/citations?user=_ALgasEAAAAJ&hl=en",
          headline: { en: "Custom Admin Headline" },
        }}
      >
        <div>Main content</div>
      </SiteShell>
    );

    const header = screen.getByRole("banner");
    expect(
      within(header).getAllByText("Custom Admin Headline").length
    ).toBeGreaterThanOrEqual(2);
    // Both desktop and mobile social rows are rendered visibly outside the mobile dropdown
    expect(
      within(header).getAllByRole("link", { name: "GitHub" }).length
    ).toBeGreaterThanOrEqual(2);
    expect(
      within(header).getAllByRole("link", { name: "LinkedIn" }).length
    ).toBeGreaterThanOrEqual(2);
    expect(
      within(header).getAllByRole("link", { name: "Email" }).length
    ).toBeGreaterThanOrEqual(2);
    // Bare Calendar icon removed from header in Story 19
    expect(
      within(header).queryByRole("link", { name: "Schedule a chat" })
    ).toBeNull();
  });

  it("renders footer social links and skip-to-content accessibility link", () => {
    render(
      <SiteShell
        locale="en"
        profile={{
          ...EMPTY_PROFILE,
          email: "guilherme.morettti@gmail.com",
          linkedinUrl: "https://www.linkedin.com/in/guimoretti",
          githubUrl: "https://github.com/GuirraMoretti",
          orcidUrl: "https://orcid.org/0009-0008-5660-810X",
          scholarUrl: "https://scholar.google.com/citations?user=_ALgasEAAAAJ&hl=en",
        }}
      >
        <div>Main content</div>
      </SiteShell>
    );

    expect(
      screen.getByRole("link", { name: "Skip to content" })
    ).toHaveAttribute("href", "#main-content");

    const footer = screen.getByRole("contentinfo");
    expect(within(footer).getByRole("link", { name: "Email" })).toHaveAttribute(
      "href",
      "mailto:guilherme.morettti@gmail.com"
    );
    expect(
      within(footer).getByRole("link", { name: "Schedule a chat" })
    ).toHaveAttribute("href", "https://calendar.app.google/2ze78X6m42MeNhSL9");
    expect(
      within(footer).getByRole("link", { name: "LinkedIn" })
    ).toHaveAttribute("href", "https://www.linkedin.com/in/guimoretti");
    expect(
      within(footer).getByRole("link", { name: "GitHub" })
    ).toHaveAttribute("href", "https://github.com/GuirraMoretti");
    expect(
      within(footer).getByRole("link", { name: "ORCID" })
    ).toHaveAttribute("href", "https://orcid.org/0009-0008-5660-810X");
    expect(
      within(footer).getByRole("link", { name: "Google Scholar" })
    ).toHaveAttribute(
      "href",
      "https://scholar.google.com/citations?user=_ALgasEAAAAJ&hl=en"
    );
  });

  it("hides footer Schedule a chat link when profile.calendarUrl is explicitly null", () => {
    render(
      <SiteShell
        locale="en"
        profile={{
          ...EMPTY_PROFILE,
          email: "guilherme.moretti@alu.ufc.br",
          calendarUrl: null,
        }}
      >
        <div>Main content</div>
      </SiteShell>
    );

    const footer = screen.getByRole("contentinfo");
    expect(
      within(footer).queryByRole("link", { name: "Schedule a chat" })
    ).toBeNull();
  });

  it("suppresses SiteHeader and SiteFooter in Focus Mode on blog article pages", () => {
    mockPathname = "/en/blog/multi-agent-rag";
    render(
      <SiteShell locale="en">
        <div>Focused Article</div>
      </SiteShell>
    );

    expect(screen.queryByRole("banner")).toBeNull();
    expect(screen.queryByRole("contentinfo")).toBeNull();
    expect(screen.getByText("Focused Article")).toBeInTheDocument();
  });
});
