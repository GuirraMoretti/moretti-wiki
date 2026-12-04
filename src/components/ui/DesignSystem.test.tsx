import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { DesignSystemShowcase } from "@/components/pages/DesignSystemShowcase";

describe("Design System Showcase page", () => {
  it("renders color tokens and typography specimens in localized views", () => {
    const ptDict = getDictionary("pt");
    render(<DesignSystemShowcase locale="pt" dictionary={ptDict} />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Design System" })
    ).toBeInTheDocument();
    expect(screen.getByText("Color Tokens")).toBeInTheDocument();
    expect(screen.getByText("Typography")).toBeInTheDocument();
  });
});
