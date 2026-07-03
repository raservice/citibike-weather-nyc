import FilterBar from "../components/filter-bar";
import Metrics from "../components/metrics";
import Section from "../components/section";
import BarGraph from "../components/bar-graph";
import InsightBanner from "../components/insight-banner";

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
    <div className="flex flex-col gap-10">

      {/* These are Global Filters */}
      <FilterBar />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Metrics
          label="Total Rides"
          value="124,592"
          delta="Up by 12% vs last month"
          deltaColor="text-green-600"
        />
        <Metrics
          label="Avg Duration"
          value="14.2 min"
          delta="Down by 4.5 min vs last month"
          deltaColor="text-red-600"
        />
        <Metrics
          label="Temperature Range"
          value="58°F - 72°F"
        />
      </div>

      {/* Ridership vs Temperature */}
      <Section title="Ridership vs Temperature">
        <BarGraph
          data={ridershipData}
          xKey="day"
          yKey="rides"
          barColor="var(--color-primary)"
        />
      </Section>

      {/* Ridership Outlook */}
      <Section title="Ridership Outlook">
        <InsightBanner text="Expect an 15% increase in ridership as rain subsides by 4 PM EST." />
      </Section>
    </div>
  );
}
