import Link from "next/link";
import { requireAdminProfile } from "@/lib/auth";
import { getAdminLeads, getAdminProperties, getRecentActivities } from "@/lib/data/admin";
import { StatCard } from "@/components/admin/StatCard";
import { LeadsPerWeekChart } from "@/components/admin/LeadsPerWeekChart";
import { LeadSourceChart } from "@/components/admin/LeadSourceChart";
import { PipelineFunnelChart } from "@/components/admin/PipelineFunnelChart";
import { LeadStageSelect, STAGE_LABELS } from "@/components/admin/LeadStageSelect";
import type { LeadStage } from "@/lib/supabase/types";

const STAGE_ORDER: LeadStage[] = ["NEW", "CONTACTED", "SITE_VISIT", "NEGOTIATION", "CLOSED_WON", "CLOSED_LOST"];

function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default async function AdminDashboardPage() {
  const profile = await requireAdminProfile();
  const [properties, leads, activities] = await Promise.all([
    getAdminProperties(profile.tenant_id),
    getAdminLeads(profile.tenant_id),
    getRecentActivities(profile.tenant_id, 10),
  ]);

  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const weekAgo = new Date(now.getTime() - 7 * 864e5);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const newLeadsToday = leads.filter((l) => l.created_at.slice(0, 10) === todayStr).length;
  const newLeadsWeek = leads.filter((l) => new Date(l.created_at) >= weekAgo).length;
  const openLeads = leads.filter((l) => l.stage !== "CLOSED_WON" && l.stage !== "CLOSED_LOST");
  const upcomingVisits = leads.filter((l) => l.visit_date && l.visit_date >= todayStr).length;
  const wonThisMonth = leads.filter(
    (l) => l.stage === "CLOSED_WON" && new Date(l.created_at) >= monthStart
  ).length;
  const closedTotal = leads.filter((l) => l.stage === "CLOSED_WON" || l.stage === "CLOSED_LOST").length;
  const wonTotal = leads.filter((l) => l.stage === "CLOSED_WON").length;
  const conversionRate = closedTotal > 0 ? Math.round((wonTotal / closedTotal) * 100) : 0;
  const pipelineValue = openLeads.reduce((sum, l) => sum + (l.expected_value ?? 0), 0);

  const todaysFollowUps = leads.filter(
    (l) => l.next_follow_up && l.next_follow_up <= todayStr && l.stage !== "CLOSED_WON" && l.stage !== "CLOSED_LOST"
  );
  const todaysVisits = leads.filter((l) => l.visit_date === todayStr);

  const weeks = [7, 6, 5, 4, 3, 2, 1, 0].map((w) => {
    const from = new Date(now.getTime() - (w + 1) * 7 * 864e5);
    const to = new Date(now.getTime() - w * 7 * 864e5);
    const count = leads.filter((l) => {
      const d = new Date(l.created_at);
      return d > from && d <= to;
    }).length;
    return { week: `W${8 - w}`, count };
  });

  const sourceCounts = new Map<string, number>();
  leads.forEach((l) => sourceCounts.set(l.source, (sourceCounts.get(l.source) ?? 0) + 1));
  const sourceData = Array.from(sourceCounts.entries()).map(([name, value]) => ({ name, value }));

  const funnelData = STAGE_ORDER.map((stage) => ({
    stage: STAGE_LABELS[stage],
    count: leads.filter((l) => l.stage === stage).length,
  }));

  const recentLeads = leads.slice(0, 8);

  return (
    <div>
      <div className="flex items-center gap-3.5 mb-[22px] flex-wrap">
        <h1 className="font-serif-brand text-[27px]">Dashboard</h1>
        <div className="ml-auto flex gap-2.5 flex-wrap">
          <span className="eyebrow eyebrow-grey self-center">
            {now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4 mb-6">
        <StatCard label="Total Properties" value={properties.length} delta={`${properties.filter((p) => p.status === "ACTIVE").length} active`} />
        <StatCard label="New Leads" value={newLeadsToday} delta={`${newLeadsWeek} this week`} />
        <StatCard label="Open Leads" value={openLeads.length} deltaColor="muted" delta="in pipeline" />
        <StatCard label="Visits Scheduled" value={upcomingVisits} deltaColor="muted" delta="upcoming" />
        <StatCard label="Deals Closed · Month" value={wonThisMonth} deltaColor="gold" delta="keep pushing" />
        <StatCard label="Pipeline Value" value={`₹${Math.round(pipelineValue / 1e5)}L`} deltaColor="muted" delta="open leads" />
        <StatCard label="Conversion Rate" value={`${conversionRate}%`} deltaColor="green" delta="won / closed" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-5">
        <div className="bg-white border border-line rounded-[14px] px-[22px] py-5">
          <h3 className="font-serif-brand text-[19px] mb-3.5">Today</h3>
          {todaysFollowUps.length === 0 && todaysVisits.length === 0 ? (
            <p className="text-muted text-sm">Nothing due today.</p>
          ) : (
            <div className="space-y-2">
              {todaysFollowUps.map((l) => {
                const overdue = l.next_follow_up! < todayStr;
                return (
                  <div key={l.id} className="flex items-center gap-2.5 text-sm border-b border-line pb-2">
                    <span className={overdue ? "text-red font-semibold" : ""}>
                      {overdue ? "Overdue" : "Follow-up"}: {l.name}
                    </span>
                    {l.phone && (
                      <>
                        <a href={`tel:${l.phone}`} className="ml-auto text-gold-dark">
                          Call
                        </a>
                        <a
                          href={`https://wa.me/91${l.phone}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-green"
                        >
                          WhatsApp
                        </a>
                      </>
                    )}
                  </div>
                );
              })}
              {todaysVisits.map((l) => (
                <div key={l.id} className="flex items-center gap-2.5 text-sm border-b border-line pb-2">
                  <span>Site visit: {l.name}</span>
                  {l.phone && (
                    <a href={`tel:${l.phone}`} className="ml-auto text-gold-dark">
                      Call
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-line rounded-[14px] px-[22px] py-5">
          <h3 className="font-serif-brand text-[19px] mb-2">Leads per week</h3>
          <LeadsPerWeekChart data={weeks} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mt-5">
        <div className="bg-white border border-line rounded-[14px] px-[22px] py-5">
          <h3 className="font-serif-brand text-[19px] mb-2">Lead sources</h3>
          {sourceData.length > 0 ? <LeadSourceChart data={sourceData} /> : <p className="text-muted text-sm">No leads yet.</p>}
        </div>
        <div className="bg-white border border-line rounded-[14px] px-[22px] py-5">
          <h3 className="font-serif-brand text-[19px] mb-2">Pipeline funnel</h3>
          <PipelineFunnelChart data={funnelData} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-5 mt-5">
        <div className="bg-white border border-line rounded-[14px] px-[22px] py-5 overflow-x-auto">
          <h3 className="font-serif-brand text-[19px] mb-3.5">Recent leads</h3>
          <table className="w-full text-[13.5px] border-collapse">
            <thead>
              <tr>
                {["Lead", "Property", "Source", "Stage"].map((h) => (
                  <th
                    key={h}
                    className="font-mono-brand text-[10.5px] tracking-[.1em] uppercase text-muted text-left px-2.5 py-2 border-b border-line"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentLeads.map((l) => (
                <tr key={l.id} className="hover:bg-[#FBFAF6]">
                  <td className="px-2.5 py-2.5 border-b border-[#F0EEE6]">
                    <Link href={`/admin/leads?lead=${l.id}`} className="font-semibold hover:underline">
                      {l.name}
                    </Link>
                    <br />
                    <span className="text-muted text-xs">{l.phone || l.email || "—"}</span>
                  </td>
                  <td className="px-2.5 py-2.5 border-b border-[#F0EEE6] text-xs">
                    {l.properties?.title ?? "General enquiry"}
                  </td>
                  <td className="px-2.5 py-2.5 border-b border-[#F0EEE6] text-xs">{l.source}</td>
                  <td className="px-2.5 py-2.5 border-b border-[#F0EEE6]">
                    <LeadStageSelect leadId={l.id} stage={l.stage} />
                  </td>
                </tr>
              ))}
              {recentLeads.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-muted text-sm py-4 text-center">
                    No leads yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="bg-white border border-line rounded-[14px] px-[22px] py-5">
          <h3 className="font-serif-brand text-[19px] mb-3.5">Recent activity</h3>
          <div className="space-y-2.5 max-h-[360px] overflow-y-auto">
            {activities.map((a) => (
              <div key={a.id} className="text-[13px] border-b border-line pb-2">
                <span className="font-mono-brand text-[10px] text-muted block">{timeAgo(a.created_at)}</span>
                <b>{a.leads?.name ?? "Unknown lead"}</b> — {a.text}
              </div>
            ))}
            {activities.length === 0 && <p className="text-muted text-sm">No activity yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
