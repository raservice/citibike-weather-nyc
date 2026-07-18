import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Section from "./section";

describe("Section", () => {
  it("renders the section title and children", () => {
    render(
      <Section title="Overview">
        <p>Child content</p>
      </Section>,
    );

    expect(screen.getByRole("heading", { name: "Overview" })).toBeInTheDocument();
    expect(screen.getByText("Child content")).toBeInTheDocument();
  });
});