"use client";

import React from "react";

type StationIntelligenceHeroProps = {
  query: string;
  stations: string[];
  onQueryChange: (value: string) => void;
  onAnalyze: () => void;
};

export function StationIntelligenceHero({
  query,
  stations,
  onQueryChange,
  onAnalyze,
}: StationIntelligenceHeroProps) {
  return (
    <section className="rounded-2xl border border-slate-700 bg-slate-900/70 p-6 shadow-lg">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.25em] text-sky-300">
            Station Intelligence
          </p>
          <h1 className="mt-2 text-3xl font-semibold text-white">
            Forecast rider demand around the network
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Explore station conditions and receive a quick demand outlook for the selected location.
          </p>
        </div>
        <div className="flex w-full max-w-xl flex-col gap-3 sm:flex-row">
          <select
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            className="flex-1 rounded-xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-sm text-white outline-none ring-0"
            aria-label="Select station"
          >
            <option value="">Select station</option>
            {stations.map((stationName, index) => (
              <option key={`${stationName}-${index}`} value={stationName}>
                {stationName}
              </option>
            ))}
          </select>
          <button
            onClick={onAnalyze}
            className="rounded-xl bg-sky-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-sky-400"
          >
            Analyze
          </button>
        </div>
      </div>
    </section>
  );
}
