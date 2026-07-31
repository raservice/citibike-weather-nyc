import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { StationIntelligenceHero } from "./station-intelligence-hero";

describe("StationIntelligenceHero", () => {
  it("renders station options and forwards interactions", async () => {
    const user = userEvent.setup();
    const onQueryChange = vi.fn();
    const onAnalyze = vi.fn();

    render(
      <StationIntelligenceHero
        query="Station A"
        stations={["Station A", "Station B"]}
        onQueryChange={onQueryChange}
        onAnalyze={onAnalyze}
      />,
    );

    expect(screen.getByRole("heading", { name: /forecast rider demand around the network/i })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Station A" })).toBeInTheDocument();

    await user.selectOptions(screen.getByRole("combobox"), "Station B");
    await user.click(screen.getByRole("button", { name: "Analyze" }));

    expect(onQueryChange).toHaveBeenCalledWith("Station B");
    expect(onAnalyze).toHaveBeenCalledTimes(1);
  });

  it("renders duplicate station names without emitting duplicate-key warnings", () => {
    const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);

    render(
      <StationIntelligenceHero
        query=""
        stations={["Station A", "Station A"]}
        onQueryChange={vi.fn()}
        onAnalyze={vi.fn()}
      />,
    );

    const duplicateKeyWarnings = consoleErrorSpy.mock.calls.filter(
      ([firstArg]) => typeof firstArg === "string" && firstArg.includes("Encountered two children with the same key"),
    );

    expect(screen.getAllByRole("option", { name: "Station A" })).toHaveLength(2);
    expect(duplicateKeyWarnings).toHaveLength(0);

    consoleErrorSpy.mockRestore();
  });
});