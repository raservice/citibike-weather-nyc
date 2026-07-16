import "./globals.css";

export const metadata = {
  title: "Citi Bike/Weather Application",
  description: "Group 10 Project",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      {/* This is the root layout */}
      <body className="min-h-screen bg-[var(--color-primary)] text-slate-100">
        <main className="mx-auto max-w-8xl px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </body>
    </html>
  );
}
