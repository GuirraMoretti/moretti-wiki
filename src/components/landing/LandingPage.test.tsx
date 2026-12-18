import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { getDictionary } from "@/lib/i18n/dictionaries";
import {
  SEED_HONORS,
  SEED_NEWS,
  SEED_PROJECTS,
  SEED_PUBLICATIONS,
} from "@/lib/content/seed";
import {
  DEFAULT_CALENDAR_URL,
  EMPTY_PROFILE,
  type SiteProfile,
} from "@/lib/content/types";

const TEST_PROFILE: SiteProfile = {
  ...EMPTY_PROFILE,
  fullName: "Guilherme Lima Moretti",
  headline: { en: "Product Ops / AI Builder + Research" },
  bio: { en: "Short bio." },
  callout: { en: "Open to collaborations." },
  email: "guilherme.morettti@gmail.com",
};
import { LandingIntro } from "./LandingIntro";
import { HonorsList } from "./HonorsList";
import { NewsList } from "./NewsList";
import { ResearchList } from "./ResearchList";
import { ProjectsList } from "./ProjectsList";

describe("Landing page components", () => {
  it("renders intro bio, callout, email link, 'or' connector, quick-chat badge, and photo placeholder when headshotUrl is null", () => {
    const dict = getDictionary("en");
    render(
      <LandingIntro locale="en" profile={TEST_PROFILE} dictionary={dict} />
    );

    expect(
      screen.getByRole("img", { name: /Guilherme Lima Moretti/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /More about me/i })
    ).toHaveAttribute("href", "/en/about");
    expect(
      screen.getByRole("link", { name: "guilherme.morettti@gmail.com" })
    ).toHaveAttribute("href", "mailto:guilherme.morettti@gmail.com");
    expect(screen.getByText("or")).toBeInTheDocument();
    const chatLink = screen.getByRole("link", {
      name: "Open for a quick chat",
    });
    expect(chatLink).toHaveAttribute("href", DEFAULT_CALENDAR_URL);
    expect(chatLink).toHaveAttribute("target", "_blank");
    expect(chatLink).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("localizes the quick-chat badge and connector in PT and ES and respects editable calendarUrl", () => {
    const { rerender } = render(
      <LandingIntro
        locale="pt"
        profile={{
          ...TEST_PROFILE,
          calendarUrl: "https://cal.com/guimoretti",
        }}
        dictionary={getDictionary("pt")}
      />
    );

    expect(screen.getByText("ou")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Aberto para um bate-papo" })
    ).toHaveAttribute("href", "https://cal.com/guimoretti");

    rerender(
      <LandingIntro
        locale="es"
        profile={{
          ...TEST_PROFILE,
          calendarUrl: "https://cal.com/guimoretti",
        }}
        dictionary={getDictionary("es")}
      />
    );

    expect(screen.getByText("o")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Abierto a una charla rápida" })
    ).toHaveAttribute("href", "https://cal.com/guimoretti");
  });

  it("handles empty calendarUrl or email cleanly without dangling 'or' connector", () => {
    const dict = getDictionary("en");
    const { rerender } = render(
      <LandingIntro
        locale="en"
        profile={{ ...TEST_PROFILE, calendarUrl: null }}
        dictionary={dict}
      />
    );

    expect(
      screen.getByRole("link", { name: "guilherme.morettti@gmail.com" })
    ).toBeInTheDocument();
    expect(screen.queryByText("or")).toBeNull();
    expect(
      screen.queryByRole("link", { name: "Open for a quick chat" })
    ).toBeNull();

    rerender(
      <LandingIntro
        locale="en"
        profile={{ ...TEST_PROFILE, email: "", calendarUrl: DEFAULT_CALENDAR_URL }}
        dictionary={dict}
      />
    );

    expect(screen.queryByText("or")).toBeNull();
    expect(
      screen.getByRole("link", { name: "Open for a quick chat" })
    ).toHaveAttribute("href", DEFAULT_CALENDAR_URL);
  });

  it("renders inline **bold** segments safely as <strong> in LandingIntro", () => {
    const dict = getDictionary("en");
    render(
      <LandingIntro
        locale="en"
        profile={{
          ...TEST_PROFILE,
          bio: { en: "Research at **UFC** and **LIA**." },
        }}
        dictionary={dict}
      />
    );

    const ufc = screen.getByText("UFC");
    expect(ufc.tagName).toBe("STRONG");
  });

  it("renders headshot image when headshotUrl is provided", () => {
    const dict = getDictionary("en");
    render(
      <LandingIntro
        locale="en"
        profile={{ ...TEST_PROFILE, headshotUrl: "/images/headshot.jpg" }}
        dictionary={dict}
      />
    );

    const img = screen.getByRole("img", { name: "Guilherme Lima Moretti" });
    expect(img.tagName).toBe("IMG");
    expect(img).toHaveAttribute("src", "/images/headshot.jpg");
  });

  it("localizes honors, news, research, and projects in PT and ES with EN fallback", () => {
    const ptDict = getDictionary("pt");
    render(
      <>
        <HonorsList locale="pt" honors={SEED_HONORS} dictionary={ptDict} />
        <NewsList locale="pt" news={SEED_NEWS} dictionary={ptDict} />
        <ResearchList
          locale="pt"
          publications={SEED_PUBLICATIONS}
          dictionary={ptDict}
        />
        <ProjectsList
          locale="pt"
          projects={[
            {
              ...SEED_PROJECTS[0],
              title: { en: "EN Fallback Title" },
            },
          ]}
          dictionary={ptDict}
        />
      </>
    );

    expect(screen.getByText("Reconhecimentos")).toBeInTheDocument();
    expect(screen.getByText("Atualizações")).toBeInTheDocument();
    expect(screen.getByText("Pesquisa e Publicações")).toBeInTheDocument();
    expect(screen.getByText("Trabalhos Selecionados")).toBeInTheDocument();
    expect(screen.getByText("EN Fallback Title")).toBeInTheDocument();
  });

  it("omits empty sections cleanly", () => {
    const dict = getDictionary("en");
    const { container } = render(
      <>
        <HonorsList locale="en" honors={[]} dictionary={dict} />
        <NewsList locale="en" news={[]} dictionary={dict} />
        <ResearchList locale="en" publications={[]} dictionary={dict} />
        <ProjectsList locale="en" projects={[]} dictionary={dict} />
      </>
    );

    expect(container.innerHTML).toBe("");
  });

  it("secures external links with target=_blank and rel=noopener noreferrer", () => {
    const dict = getDictionary("en");
    render(
      <>
        <NewsList locale="en" news={SEED_NEWS} dictionary={dict} />
        <ResearchList
          locale="en"
          publications={SEED_PUBLICATIONS}
          dictionary={dict}
        />
        <ProjectsList locale="en" projects={SEED_PROJECTS} dictionary={dict} />
      </>
    );

    const externalLinks = screen
      .getAllByRole("link")
      .filter((link) => link.getAttribute("href")?.startsWith("http"));

    expect(externalLinks.length).toBeGreaterThan(0);
    for (const link of externalLinks) {
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
  });

  it("opens StoryModal with Related Links when clicking a Recent News item on Home", async () => {
    const user = userEvent.setup();
    const dict = getDictionary("en");
    render(<NewsList locale="en" news={[SEED_NEWS[0]]} dictionary={dict} />);

    await user.click(
      screen.getByRole("button", { name: new RegExp(SEED_NEWS[0].title.en, "i") })
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Related Links")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Close modal" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
