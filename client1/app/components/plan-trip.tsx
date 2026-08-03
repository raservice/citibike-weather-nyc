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
  onStartStationChange: (value: string) => void;
  onDestinationStationChange: (value: string) => void;
  onEstimate: () => void;
};

export function TripPlannerForm({
  stations,
  startStationId,
  destinationStationId,
  onStartStationChange,
  onDestinationStationChange,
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

        <p className="rounded-xl border border-dashed border-slate-700 bg-slate-950/60 px-4 py-3 text-sm leading-6 text-slate-300">
          Shows historical average duration and weather impact for this route based on past trip data.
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
