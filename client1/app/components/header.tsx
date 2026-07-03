import Link from "next/link";

export default function Header() {
  return (
    <header className="w-full bg-primary text-white px-6 py-4 shadow-md">
      <nav className="flex gap-6 text-lg font-medium">
        <Link href="/dashboard">Dashboard</Link>
        <Link href="/station-demand">Station Demand</Link>
        <Link href="/trip-planner">Trip Planner</Link>
      </nav>
    </header>
  );
}
