export default function InsightBanner({ text }: { text: string }) {
  return (
    <div className="bg-secondary text-white p-4 rounded-lg shadow-md">
      {text}
    </div>
  );
}
