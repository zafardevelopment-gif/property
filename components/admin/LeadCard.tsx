import type { LeadWithProperty } from "@/lib/data/admin";

const RATING_COLOR: Record<string, string> = {
  HOT: "bg-red",
  WARM: "bg-gold",
  COLD: "bg-[#6B7280]",
};

export function LeadCard({ lead, onClick }: { lead: LeadWithProperty; onClick?: () => void }) {
  const todayStr = new Date().toISOString().slice(0, 10);
  const overdue =
    !!lead.next_follow_up &&
    lead.next_follow_up < todayStr &&
    lead.stage !== "CLOSED_WON" &&
    lead.stage !== "CLOSED_LOST";

  return (
    <div
      onClick={onClick}
      className={`bg-white border rounded-[11px] px-3.5 py-3 mb-2.5 cursor-pointer transition hover:shadow-[0_2px_10px_rgba(16,24,40,.08)] hover:-translate-y-0.5 ${
        overdue ? "border-red" : "border-line"
      }`}
    >
      <div className="flex items-center gap-1.5">
        {lead.rating && <span className={`w-2 h-2 rounded-full ${RATING_COLOR[lead.rating]}`} />}
        <b className="text-sm">{lead.name}</b>
      </div>
      <div className="text-[12.5px] text-muted my-0.5">📞 {lead.phone || lead.email || "—"}</div>
      <span className="text-xs text-navy bg-[#EEF1F7] rounded-[7px] px-2 py-0.5 inline-block my-1">
        {lead.properties?.title ?? "General enquiry"}
      </span>
      {overdue && <div className="text-red text-[11px] font-bold mt-1">⚠ Follow-up overdue ({lead.next_follow_up})</div>}
      <div className="flex justify-between font-mono-brand text-[9.5px] text-muted mt-1.5 uppercase tracking-wide">
        <span>{lead.source}</span>
        <span>{new Date(lead.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
      </div>
    </div>
  );
}
