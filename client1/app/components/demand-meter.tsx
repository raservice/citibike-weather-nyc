export default function DemandMeter({ level }: { level: "Low" | "Moderate" | "High" }) {
  const colors = {
    Low: "bg-green-500",
    Moderate: "bg-yellow-500",
    High: "bg-red-600",
  };

  return (
    <div className="flex items-center gap-3">
      <div className={`h-4 w-4 rounded-full ${colors[level]}`} />
      <span className="text-lg font-semibold">{level} Demand</span>
    </div>
  );
}
