export default function Metrics({
  label,
  value,
  delta,
  deltaColor,
}: {
  label: string;
  value: string;
  delta?: string;
  deltaColor?: string;
}) {
  return (
    <div className="bg-white dark:bg-black shadow-md rounded-xl p-6">
      <p className="text-sm text-zinc-500">{label}</p>
      <p className="text-3xl font-bold text-foreground">{value}</p>
      {delta && (
        <p className={`text-sm ${deltaColor ?? "text-zinc-600"}`}>{delta}</p>
      )}
    </div>
  );
}
