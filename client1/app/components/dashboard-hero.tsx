type DashboardHeroProps = {
  summary: {
    totalRidesLabel: string;
    avgDurationLabel: string;
    temperatureRangeLabel: string;
  };
};

export default function DashboardHero({ summary }: DashboardHeroProps) {
  return (
    <section className="rounded-[2rem] border border-white/10 bg-[var(--color-primary)] p-8 text-slate-100 shadow-lg shadow-black/10">
      <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white">
            We aim to provide NYC Citibike ridership insights based on weather and station demand trends.
          </h1>

          <p className="mt-4 max-w-2xl text-base text-slate-300">
            With this website, you can analyze station demand, plan a weather-safe route, and stay ahead of ridership surges with predictions based on historical data.
          </p>
        </div>

        <div className="w-full max-w-md rounded-[2rem] border border-slate-700 bg-slate-900/70 p-6 shadow-lg">
          <p className="text-2xl font-semibold text-white">Dashboard Summary</p>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-3xl bg-[var(--color-primary)] p-4 text-white break-words leading-tight">
              <p className="text-xs uppercase tracking-wide text-slate-300">
                Rides
              </p> 
              <p className="mt-3 text-xl font-semibold">{summary.totalRidesLabel}</p>
            </div>

            <div className="rounded-3xl bg-[var(--color-secondary)] p-4 text-white break-words leading-tight">
              <p className="text-xs uppercase tracking-wide text-slate-200">
                Avg Duration
              </p>
              <p className="mt-3 text-xl font-semibold">{summary.avgDurationLabel}</p>
            </div>

            <div className="rounded-3xl bg-[var(--color-highlight)] p-4 text-slate-900 break-words leading-tight">
              <p className="text-xs uppercase tracking-wide text-slate-700">
                Temp Range
              </p>
              <p className="mt-3 text-xl font-semibold">{summary.temperatureRangeLabel}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
