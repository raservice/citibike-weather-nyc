"use client";

import React from "react";

type TravelTimeResultProps = {
  minutes: number;
};

export function TravelTimeResult({ minutes }: TravelTimeResultProps) {
  const label = minutes > 0 ? `${minutes} min` : "Awaiting live estimate";

  return (
    <section className="rounded-2xl border border-slate-700 bg-slate-900/70 p-6 shadow-lg">
      <p className="text-sm font-medium uppercase tracking-[0.25em] text-sky-300">Estimated Time</p>
      <p className="mt-2 text-4xl font-semibold text-white">{label}</p>
    </section>
  );
}
