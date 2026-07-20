import { requireAdminProfile } from "@/lib/auth";
import { getAdminLeads, getAdminProperties, getLeadActivities } from "@/lib/data/admin";
import { MonthlyLeadsChart } from "@/components/admin/MonthlyLeadsChart";

export default async function AdminReportsPage() {
  const profile = await requireAdminProfile();
  const [leads, properties] = await Promise.all([
    getAdminLeads(profile.tenant_id),
    getAdminProperties(profile.tenant_id),
  ]);

  // Month-wise leads, last 6 months.
  const now = new Date();
  const months = Array.from({ length: 6 }).map((_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    const label = d.toLocaleDateString("en-IN", { month: "short" });
    const count = leads.filter((l) => {
      const created = new Date(l.created_at);
      return created.getFullYear() === d.getFullYear() && created.getMonth() === d.getMonth();
    }).length;
    return { month: label, count };
  });

  // Source performance: leads -> visits -> won, per source.
  const sources = Array.from(new Set(leads.map((l) => l.source)));
  const sourcePerf = sources.map((source) => {
    const sourceLeads = leads.filter((l) => l.source === source);
    const visits = sourceLeads.filter((l) => !!l.visit_date).length;
    const won = sourceLeads.filter((l) => l.stage === "CLOSED_WON").length;
    return { source, leads: sourceLeads.length, visits, won };
  });

  // Average days-to-close: created_at -> most recent STAGE_CHANGE activity for CLOSED_WON leads.
  const wonLeads = leads.filter((l) => l.stage === "CLOSED_WON");
  let totalDays = 0;
  let closedCount = 0;
  for (const lead of wonLeads) {
    const activities = await getLeadActivities(profile.tenant_id, lead.id);
    const closingActivity = activities.find((a) => a.type === "STAGE_CHANGE" && a.text.includes("CLOSED_WON"));
    const closedAt = closingActivity ? new Date(closingActivity.created_at) : new Date(lead.created_at);
    const days = Math.round((closedAt.getTime() - new Date(lead.created_at).getTime()) / 864e5);
    totalDays += Math.max(days, 0);
    closedCount++;
  }
  const avgDaysToClose = closedCount > 0 ? Math.round(totalDays / closedCount) : 0;

  // Properties by enquiry count.
  const enquiryCounts = new Map<string, number>();
  leads.forEach((l) => {
    if (l.property_id) enquiryCounts.set(l.property_id, (enquiryCounts.get(l.property_id) ?? 0) + 1);
  });
  const topProperties = properties
    .map((p) => ({ title: p.title, count: enquiryCounts.get(p.id) ?? 0 }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  return (
    <div>
      <h1 className="font-serif-brand text-[27px] mb-[22px]">Reports</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white border border-line rounded-[14px] px-[22px] py-5">
          <h3 className="font-serif-brand text-[19px] mb-2">Leads per month</h3>
          <MonthlyLeadsChart data={months} />
        </div>

        <div className="bg-white border border-line rounded-[14px] px-[22px] py-5">
          <h3 className="font-serif-brand text-[19px] mb-3.5">Average days to close</h3>
          <div className="font-serif-brand text-[40px] font-bold text-gold">{avgDaysToClose}</div>
          <p className="text-muted text-sm">days from lead creation to Closed Won ({closedCount} deals)</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-5">
        <div className="bg-white border border-line rounded-[14px] px-[22px] py-5 overflow-x-auto">
          <h3 className="font-serif-brand text-[19px] mb-3.5">Source performance</h3>
          <table className="w-full text-[13.5px] border-collapse">
            <thead>
              <tr>
                {["Source", "Leads", "Visits", "Won"].map((h) => (
                  <th key={h} className="font-mono-brand text-[10.5px] tracking-[.1em] uppercase text-muted text-left px-2.5 py-2 border-b border-line">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sourcePerf.map((s) => (
                <tr key={s.source}>
                  <td className="px-2.5 py-2 border-b border-[#F0EEE6]">{s.source}</td>
                  <td className="px-2.5 py-2 border-b border-[#F0EEE6]">{s.leads}</td>
                  <td className="px-2.5 py-2 border-b border-[#F0EEE6]">{s.visits}</td>
                  <td className="px-2.5 py-2 border-b border-[#F0EEE6]">{s.won}</td>
                </tr>
              ))}
              {sourcePerf.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-muted text-sm py-4 text-center">
                    No leads yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="bg-white border border-line rounded-[14px] px-[22px] py-5 overflow-x-auto">
          <h3 className="font-serif-brand text-[19px] mb-3.5">Properties by enquiry count</h3>
          <table className="w-full text-[13.5px] border-collapse">
            <thead>
              <tr>
                {["Property", "Enquiries"].map((h) => (
                  <th key={h} className="font-mono-brand text-[10.5px] tracking-[.1em] uppercase text-muted text-left px-2.5 py-2 border-b border-line">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {topProperties.map((p) => (
                <tr key={p.title}>
                  <td className="px-2.5 py-2 border-b border-[#F0EEE6]">{p.title}</td>
                  <td className="px-2.5 py-2 border-b border-[#F0EEE6]">{p.count}</td>
                </tr>
              ))}
              {topProperties.length === 0 && (
                <tr>
                  <td colSpan={2} className="text-muted text-sm py-4 text-center">
                    No properties yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
