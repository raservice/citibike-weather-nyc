export default function FilterBar() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
      <div className="text-lg font-semibold">01/01/2024 - 01/07/2024</div>

      <div className="flex gap-3">
        <button className="px-4 py-2 rounded-md bg-primary text-white hover:bg-secondary transition">
          Sunny Only
        </button>
        <button className="px-4 py-2 rounded-md bg-tertiary text-white hover:bg-red-600 transition">
          Reset
        </button>
      </div>
    </div>
  );
}
