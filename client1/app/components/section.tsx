export default function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white dark:bg-black shadow-md rounded-xl p-6">
      <h2 className="text-xl font-semibold mb-4 text-foreground">{title}</h2>
      {children}
    </div>
  );
}
