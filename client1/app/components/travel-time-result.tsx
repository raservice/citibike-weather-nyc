"use client";

import React from "react";

type TravelTimeResultProps = {
  minutes: number;
  noRouteFound?: boolean;
};

export function TravelTimeResult({ minutes, noRouteFound = false }: TravelTimeResultProps) {
  const label = noRouteFound ? "No estimate available" : minutes > 0 ? `${minutes} min` : "Awaiting live estimate";

  return (
    <section className="rounded-2xl border border-slate-700 bg-slate-900/70 p-6 shadow-lg">
      <p className="text-sm font-medium uppercase tracking-[0.25em] text-sky-300">Estimated Time</p>
      <p className="mt-2 text-4xl font-semibold text-white">{label}</p>
      {noRouteFound && (
        <p className="mt-4 text-sm text-amber-300">
          No historical trip data found for this station pair. Try a more popular route.
        </p>
      )}
    </section>
  );
}
