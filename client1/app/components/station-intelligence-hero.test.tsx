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
});