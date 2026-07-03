export default function SearchBar({ placeholder }: { placeholder: string }) {
  return (
    <input
      type="text"
      placeholder={placeholder}
      className="w-full px-4 py-3 rounded-lg border border-zinc-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-primary"
    />
  );
}
