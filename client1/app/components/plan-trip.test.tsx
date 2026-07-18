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
    const onDateTimeChange = vi.fn();
    const onConditionChange = vi.fn();
    const onEstimate = vi.fn();

    render(
      <TripPlannerForm
        stations={stations}
        startStationId="a"
        destinationStationId="b"
        dateTime="2026-07-17T10:30"
        condition="Clear Sky"
        onStartStationChange={onStartStationChange}
        onDestinationStationChange={onDestinationStationChange}
        onDateTimeChange={onDateTimeChange}
        onConditionChange={onConditionChange}
        onEstimate={onEstimate}
      />,
    );

    const selects = screen.getAllByRole("combobox");
    await user.selectOptions(selects[0], "b");
    await user.selectOptions(selects[1], "a");
    await user.clear(screen.getByDisplayValue("2026-07-17T10:30"));
    await user.type(screen.getByLabelText("Departure Time"), "2026-07-18T09:45");
    await user.selectOptions(selects[2], "Snow");
    await user.click(screen.getByRole("button", { name: "Estimate Trip Time" }));

    expect(onStartStationChange).toHaveBeenCalledWith("b");
    expect(onDestinationStationChange).toHaveBeenCalledWith("a");
    expect(onDateTimeChange).toHaveBeenCalled();
    expect(onConditionChange).toHaveBeenCalledWith("Snow");
    expect(onEstimate).toHaveBeenCalledTimes(1);
  });
});