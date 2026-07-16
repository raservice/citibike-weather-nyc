"use client";

import React from "react";

type WhyPredictionCardProps = {
  reasons: Array<{
    icon: string;
    title: string;
    description: string;
  }>;
};

export function WhyPredictionCard({ reasons }: WhyPredictionCardProps) {
  return (
    <section className="rounded-2xl border border-slate-700 bg-slate-900/70 p-6 shadow-lg">
      <p className="text-sm font-medium uppercase tracking-[0.25em] text-sky-300"> /* could change phrasing */
        Why This Forecast?
      </p>
      <div className="mt-4 space-y-4">
        {reasons.map((reason, index) => (
          <div key={`${reason.title}-${index}`} className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <div className="flex items-center gap-3">
              <span className="text-lg">{reason.icon}</span>
              <h3 className="font-semibold text-white">{reason.title}</h3>
            </div>
            <p className="mt-2 text-sm text-slate-300">{reason.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
