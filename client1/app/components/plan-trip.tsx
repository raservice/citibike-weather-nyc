"use client";

import React from "react";

type Station = {
  id: string;
  name: string;
  lat?: number;
  lng?: number;
  x?: number;
  y?: number;
};

type TripPlannerFormProps = {
  stations: Station[];
  startStationId: string;
  destinationStationId: string;
  dateTime: string;
  condition?: string;
  onStartStationChange: (value: string) => void;
  onDestinationStationChange: (value: string) => void;
  onDateTimeChange: (value: string) => void;
  onConditionChange?: (value: "Clear Sky" | "Light Rain" | "Moderate Rain" | "Heavy Rain" | "Snow") => void;
  onEstimate: () => void;
};

export function TripPlannerForm({
  stations,
  startStationId,
  destinationStationId,
  dateTime,
  condition = "Clear Sky",
  onStartStationChange,
  onDestinationStationChange,
  onDateTimeChange,
  onConditionChange,
  onEstimate,
}: TripPlannerFormProps) {
  return (
    <section className="rounded-2xl border border-slate-700 bg-slate-900/70 p-6 shadow-lg">
      <p className="text-sm font-medium uppercase tracking-[0.25em] text-sky-300">Trip Planner</p>
      <div className="mt-4 space-y-4">
        <label className="block text-sm text-slate-300">
          <span className="mb-1 block">Starting Station</span>
          <select
            value={startStationId}
            onChange={(event) => onStartStationChange(event.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-white"
          >
            {stations.map((station) => (
              <option key={station.id} value={station.id}>
                {station.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm text-slate-300">
          <span className="mb-1 block">Destination</span>
          <select
            value={destinationStationId}
            onChange={(event) => onDestinationStationChange(event.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-white"
          >
            {stations.map((station) => (
              <option key={station.id} value={station.id}>
                {station.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm text-slate-300">
          <span className="mb-1 block">Departure Time</span>
          <input
            type="datetime-local"
            value={dateTime}
            onChange={(event) => onDateTimeChange(event.target.value)}
            className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-white"
          />
        </label>

        <label className="block text-sm text-slate-300">
          <span className="mb-1 block">Weather Condition</span>
          <select
            value={condition}
            onChange={(event) => onConditionChange?.(event.target.value as "Clear Sky" | "Light Rain" | "Moderate Rain" | "Heavy Rain" | "Snow")}
            className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-white"
            aria-label="Weather Condition"
          >
            <option value="Clear Sky">Clear Sky</option>
            <option value="Light Rain">Light Rain</option>
            <option value="Moderate Rain">Moderate Rain</option>
            <option value="Heavy Rain">Heavy Rain</option>
            <option value="Snow">Snow</option>
          </select>
        </label>

        <p className="rounded-xl border border-dashed border-slate-700 bg-slate-950/60 px-4 py-3 text-sm leading-6 text-slate-300">
          This estimate is pulled from live trip history around your selected departure hour, with weather thresholds applied by the backend.
        </p>

        <button
          onClick={onEstimate}
          className="w-full rounded-xl bg-sky-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-sky-400"
        >
          Estimate Trip Time
        </button>
      </div>
    </section>
  );
}
