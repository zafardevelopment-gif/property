"use client";

import { useState, useTransition } from "react";
import toast from "react-hot-toast";
import { addActivityAction, updateLeadFieldsAction } from "@/app/actions/admin-leads";
import { STAGE_LABELS } from "@/components/admin/LeadStageSelect";
import type { LeadWithProperty } from "@/lib/data/admin";

export function VisitsPageClient({ visits }: { visits: LeadWithProperty[] }) {
  const [isPending, startTransition] = useTransition();
  const [rows, setRows] = useState(visits);
  const todayStr = new Date().toISOString().slice(0, 10);

  function markOutcome(leadId: string, outcome: "Completed" | "No-show") {
    startTransition(async () => {
      const res = await addActivityAction({ leadId, type: "VISIT", text: `Visit ${outcome.toLowerCase()}.` });
      if (res.ok) {
        toast.success(`Marked ${outcome}`);
      } else {
        toast.error(res.error ?? "Could not update");
      }
    });
  }

  function reschedule(leadId: string, date: string) {
    setRows((prev) => prev.map((r) => (r.id === leadId ? { ...r, visit_date: date } : r)));
    startTransition(async () => {
      const res = await updateLeadFieldsAction(leadId, { visitDate: date });
      if (!res.ok) toast.error(res.error ?? "Could not reschedule");
    });
  }

  return (
    <div className="bg-white border border-line rounded-[14px] p-5 overflow-x-auto">
      {rows.length === 0 ? (
        <p className="text-muted">No site visits scheduled yet. Visits booked on the website appear here automatically.</p>
      ) : (
        <table className="w-full text-[13.5px] border-collapse">
          <thead>
            <tr>
              {["Date", "Visitor", "Property", "Stage", ""].map((h) => (
                <th key={h} className="font-mono-brand text-[10.5px] tracking-[.1em] uppercase text-muted text-left px-2.5 py-2 border-b border-line">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows
              .slice()
              .sort((a, b) => (a.visit_date! < b.visit_date! ? -1 : 1))
              .map((l) => {
                const past = l.visit_date! < todayStr;
                return (
                  <tr key={l.id} className="hover:bg-[#FBFAF6]">
                    <td className="px-2.5 py-2.5 border-b border-[#F0EEE6]">
                      <input
                        type="date"
                        defaultValue={l.visit_date ?? ""}
                        disabled={isPending}
                        onChange={(e) => reschedule(l.id, e.target.value)}
                        className="border border-line rounded-[8px] px-2 py-1 text-xs mr-2"
                      />
                      <span
                        className={`text-[11px] font-mono-brand font-bold rounded-full px-2 py-0.5 ${
                          past ? "bg-red-bg text-red" : "bg-green-bg text-green"
                        }`}
                      >
                        {past ? "past" : "upcoming"}
                      </span>
                    </td>
                    <td className="px-2.5 py-2.5 border-b border-[#F0EEE6]">
                      <b>{l.name}</b>
                      <br />
                      <span className="text-muted text-xs">📞 {l.phone || "—"}</span>
                    </td>
                    <td className="px-2.5 py-2.5 border-b border-[#F0EEE6] text-xs">{l.properties?.title ?? "General enquiry"}</td>
                    <td className="px-2.5 py-2.5 border-b border-[#F0EEE6] text-xs">{STAGE_LABELS[l.stage]}</td>
                    <td className="px-2.5 py-2.5 border-b border-[#F0EEE6] whitespace-nowrap">
                      <button
                        disabled={isPending}
                        onClick={() => markOutcome(l.id, "Completed")}
                        className="bg-green-bg text-green text-xs font-semibold rounded-[8px] px-2.5 py-1.5 mr-1.5"
                      >
                        Completed
                      </button>
                      <button
                        disabled={isPending}
                        onClick={() => markOutcome(l.id, "No-show")}
                        className="bg-red-bg text-red text-xs font-semibold rounded-[8px] px-2.5 py-1.5"
                      >
                        No-show
                      </button>
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      )}
    </div>
  );
}
