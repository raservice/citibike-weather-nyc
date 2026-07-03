import "./globals.css";
import Link from "next/link";

export const metadata = {
  title: "Citi Bike/Weather Application",
  description: "Group 10 Project",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header
          style={{
            padding: "1rem",
            backgroundColor: "var(--color-primary)",
            color: "white",
          }}
        >
          <nav style={{ display: "flex", gap: "1rem" }}>
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/station-demand">Station Demand</Link>
            <Link href="/trip-planner">Trip Planner</Link>
          </nav>
        </header>

        <main style={{ padding: "1rem" }}>
          {children}
        </main>
      </body>
    </html>
  );
}
