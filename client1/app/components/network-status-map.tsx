"use client";

interface NetworkNode {
  name?: string;
  status?: "optimal" | "watch" | "critical";
  x?: number;
  y?: number;
}

interface NetworkStatusMapProps {
  nodes: NetworkNode[];
}

const STATUS_COLORS: Record<NonNullable<NetworkNode["status"]>, string> = {
  optimal: "#22c55e",
  watch: "#f59e0b",
  critical: "#de5e02",
};

export function NetworkStatusMap({ nodes }: NetworkStatusMapProps) {
  const safeNodes = Array.isArray(nodes) ? nodes : [];

  return (
    <section className="rounded-3xl border border-slate-800 bg-slate-950/70 p-6 shadow-sm">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-400">Network Status</p>
          <h3 className="mt-1 text-xl font-semibold text-slate-100">
            Station demand across the network
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-sm text-slate-300">
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-sm" /> Stable
          </span>
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400 shadow-sm" /> Moderate
          </span>
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-orange-400 shadow-sm" /> Peak
          </span>
        </div>
      </div>

      <div className="space-y-4">
        {safeNodes.map((node, index) => {
          const status = node.status ?? "optimal";
          const label = node.name ?? `Station ${index + 1}`;

          return (
            <div
              key={`${label}-${index}`}
              className="flex items-start justify-between rounded-3xl border border-slate-800 bg-slate-900/80 p-5"
            >
              <div className="max-w-[80%]">
                <h4 className="font-semibold text-slate-100">{label}</h4>
                <p className="mt-1 text-sm leading-6 text-slate-300">{generateNotice(status)}</p>
              </div>

              <span
                className="mt-1 h-3 w-3 shrink-0 rounded-full"
                style={{ backgroundColor: STATUS_COLORS[status] }}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}

function generateNotice(status: NonNullable<NetworkNode["status"]>) {
  switch (status) {
    case "optimal":
      return "Low network demand at this station, matching the current historical pattern.";
    case "watch":
      return "Moderate network demand here and activity is elevated compared to quieter periods.";
    case "critical":
      return "High network demand at this station, indicating a peak activity period historically.";
  }
}
