"use client";

import Header from "../components/header";
import DashboardHero from "../components/dashboard-hero";
import BarGraph from "../components/bar-graph";
import InsightBanner from "../components/insight-banner";
import Section from "../components/section";

export default function Dashboard() {
  // Mock data for graph
  const ridershipData = [
    { day: "Jan 1", rides: 10234 },
    { day: "Jan 2", rides: 11892 },
    { day: "Jan 3", rides: 13210 },
    { day: "Jan 4", rides: 12540 },
    { day: "Jan 5", rides: 14022 },
    { day: "Jan 6", rides: 14550 },
    { day: "Jan 7", rides: 14332 },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-transparent text-slate-100">
      <Header active="dashboard" />

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:px-12">
        <DashboardHero />

        <div className="grid gap-6 xl:grid-cols-[1.5fr_0.9fr]">
          <Section title="Ridership Volume vs Temperature">
            <BarGraph
              data={ridershipData}
              xKey="day"
              yKey="rides"
              barColor="#2563EB"
            />
          </Section>

          <Section title="Ridership Outlook">
            <InsightBanner text="This graph shows that ridership often rises after periods of rain from past data." />
          </Section>
        </div>
      </main>
    </div>
  );
}
