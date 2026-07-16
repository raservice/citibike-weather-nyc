"use client";

import React from "react";

type DemandForecastCardProps = {
  stationName: string;
  demandLevel: string;
  departuresPerHour: string;
  availability: string;
  rebalanceStatus: string;
};

export function DemandForecastCard({
  stationName,
  demandLevel,
  departuresPerHour,
  availability,
  rebalanceStatus,
}: DemandForecastCardProps) {
  return (
    <section className="rounded-2xl border border-slate-700 bg-slate-900/70 p-6 shadow-lg">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.25em] text-sky-300">
            Demand Forecast
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-white">{stationName}</h2>
        </div>
        <span className="rounded-full bg-amber-500/20 px-3 py-1 text-sm font-semibold text-amber-300">
          {demandLevel}
        </span>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div>
          <p className="text-sm text-slate-400">Departures / hr</p>
          <p className="mt-1 text-lg font-semibold text-white">{departuresPerHour}</p>
        </div>
        <div>
          <p className="text-sm text-slate-400">Availability</p>
          <p className="mt-1 text-lg font-semibold text-white">{availability}</p>
        </div>
        <div>
          <p className="text-sm text-slate-400">Rebalance</p>
          <p className="mt-1 text-lg font-semibold text-white">{rebalanceStatus}</p>
        </div>
      </div>
    </section>
  );
}
