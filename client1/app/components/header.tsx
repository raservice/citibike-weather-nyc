"use client";

import Link from "next/link";

type HeaderProps = {
  active?: string;
};

export default function Header({ active = "dashboard" }: HeaderProps) {
  const links = [
    { href: "/dashboard", label: "Dashboard", key: "dashboard" },
    { href: "/station-demand", label: "Station Demand", key: "station-forecast" },
    { href: "/trip-planner", label: "Trip Planner", key: "trip-planner" },
  ];

  return (
    <header className="w-full bg-slate-900/95 px-6 py-4 text-white shadow-md">
      <nav className="flex items-center justify-between text-lg font-medium">
        <div className="flex gap-6">
          {links.map((link) => (
            <Link
              key={link.key}
              href={link.href}
              className={active === link.key ? "text-sky-300" : "text-slate-200 hover:text-white"}
            >
              {link.label}
            </Link>
          ))}
        </div>
        <span className="text-slate-300">Group 10</span>
      </nav>
    </header>
  );
}
