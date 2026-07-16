"use client";

import React from "react";

type InsightCalloutProps = {
  title?: string;
  text?: string;
  description?: string;
};

export function InsightCallout({ title = "Insight", text, description }: InsightCalloutProps) {
  return (
    <section className="rounded-2xl border border-slate-700 bg-slate-900/70 p-5 shadow-lg">
      <p className="text-sm font-medium uppercase tracking-[0.25em] text-sky-300">{title}</p>
      {text ? <p className="mt-2 text-sm text-slate-300">{text}</p> : null}
      {description ? <p className="mt-2 text-sm text-slate-300">{description}</p> : null}
    </section>
  );
}
