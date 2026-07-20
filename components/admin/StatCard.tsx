export function StatCard({
  label,
  value,
  delta,
  deltaColor = "green",
}: {
  label: string;
  value: string | number;
  delta?: string;
  deltaColor?: "green" | "gold" | "muted";
}) {
  const deltaClass =
    deltaColor === "green" ? "text-green" : deltaColor === "gold" ? "text-gold-dark" : "text-muted";
  return (
    <div className="bg-white border border-line rounded-[14px] px-5 py-[19px]">
      <div className="font-mono-brand text-[10.5px] tracking-[.13em] uppercase text-muted">{label}</div>
      <div className="font-serif-brand text-[31px] font-bold mt-1.5">{value}</div>
      {delta && <div className={`text-xs mt-1 font-semibold ${deltaClass}`}>{delta}</div>}
    </div>
  );
}
