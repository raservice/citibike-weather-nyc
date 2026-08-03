import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TripPlannerForm } from "./plan-trip";

const stations = [
  { id: "a", name: "Start Station" },
  { id: "b", name: "End Station" },
];

describe("TripPlannerForm", () => {
  it("renders fields and forwards user input", async () => {
    const user = userEvent.setup();
    const onStartStationChange = vi.fn();
    const onDestinationStationChange = vi.fn();
    const onEstimate = vi.fn();

    render(
      <TripPlannerForm
        stations={stations}
        startStationId="a"
        destinationStationId="b"
        onStartStationChange={onStartStationChange}
        onDestinationStationChange={onDestinationStationChange}
        onEstimate={onEstimate}
      />
    );

    const selects = screen.getAllByRole("combobox");

    expect(selects).toHaveLength(2);

    await user.selectOptions(selects[0], "b");
    await user.selectOptions(selects[1], "a");
    await user.click(screen.getByRole("button", { name: "Estimate Trip Time" }));

    expect(onStartStationChange).toHaveBeenCalledWith("b");
    expect(onDestinationStationChange).toHaveBeenCalledWith("a");
    expect(onEstimate).toHaveBeenCalledTimes(1);
  });
});