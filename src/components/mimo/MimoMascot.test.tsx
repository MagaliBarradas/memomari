import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MimoMascot } from "./MimoMascot";
import { mimoExpressions, mimoRegistry } from "./mimo-registry";

describe("MimoMascot", () => {
  it("keeps every required expression registered", () => {
    expect(Object.keys(mimoRegistry)).toHaveLength(31);
    expect(mimoExpressions).toContain("waving");
    expect(mimoExpressions).toContain("drinking-water");
    expect(mimoExpressions).toContain("shopping-basket");
  });

  it("announces a pending official asset without inventing an illustration", () => {
    render(<MimoMascot expression="sad" alt="Mimo triste" state="welcome" context="today" />);

    expect(screen.getByRole("img", { name: /Mimo triste.*pendente/i })).toBeInTheDocument();
    expect(screen.getByText("Mimo").closest("figure")).toHaveAttribute("data-state", "welcome");
    expect(screen.getByText("Mimo").closest("figure")).toHaveAttribute("data-context", "today");
  });

  it("only enables movement when explicitly requested", () => {
    const { rerender } = render(<MimoMascot expression="waving" />);
    const figure = screen.getByRole("img", { name: "Mimo acenando" }).closest("figure");
    expect(figure).not.toHaveClass("mimo-mascot--animated");

    rerender(<MimoMascot expression="waving" animated />);
    expect(screen.getByRole("img", { name: "Mimo acenando" }).closest("figure")).toHaveClass(
      "mimo-mascot--animated",
    );
  });
});
