"use client";

import { useEffect, useState, useTransition } from "react";
import toast from "react-hot-toast";
import { Drawer } from "@/components/ui/Drawer";
import { getLeadDetailAction } from "@/app/actions/admin-data";
import { updateLeadStageAction, updateLeadFieldsAction, addActivityAction, deleteLeadAction } from "@/app/actions/admin-leads";
import type { Activity, LeadRating, LeadStage } from "@/lib/supabase/types";
import type { LeadWithProperty } from "@/lib/data/admin";
import { STAGES, STAGE_LABELS } from "@/components/admin/LeadStageSelect";

export function LeadDrawer({
  leadId,
  onClose,
  onChanged,
}: {
  leadId: string | null;
  onClose: () => void;
  onChanged?: () => void;
}) {
  const [lead, setLead] = useState<LeadWithProperty | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loadedForId, setLoadedForId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState("");
  const [isPending, startTransition] = useTransition();

  const loading = !!leadId && loadedForId !== leadId;

  useEffect(() => {
    if (!leadId) return;
    let cancelled = false;
    getLeadDetailAction(leadId).then((res) => {
      if (cancelled) return;
      setLead(res.lead);
      setActivities(res.activities);
      setLoadedForId(leadId);
    });
    return () => {
      cancelled = true;
    };
  }, [leadId]);

  function refresh() {
    if (!leadId) return;
    getLeadDetailAction(leadId).then((res) => {
      setLead(res.lead);
      setActivities(res.activities);
    });
  }

  function handleStageChange(stage: LeadStage) {
    if (!lead) return;
    let lostReason: string | undefined;
    if (stage === "CLOSED_LOST") {
      lostReason = window.prompt("Reason for losing this lead? (optional)") ?? undefined;
    }
    startTransition(async () => {
      const res = await updateLeadStageAction(lead.id, stage, lostReason);
      if (res.ok) {
        toast.success(`Moved to ${STAGE_LABELS[stage]}`);
        refresh();
        onChanged?.();
      } else {
        toast.error(res.error ?? "Could not update");
      }
    });
  }

  function handleFieldUpdate(fields: Parameters<typeof updateLeadFieldsAction>[1]) {
    if (!lead) return;
    startTransition(async () => {
      const res = await updateLeadFieldsAction(lead.id, fields);
      if (res.ok) {
        refresh();
        onChanged?.();
      } else {
        toast.error(res.error ?? "Could not update");
      }
    });
  }

  function handleAddNote() {
    if (!lead || !noteText.trim()) return;
    startTransition(async () => {
      const res = await addActivityAction({ leadId: lead.id, type: "NOTE", text: noteText.trim() });
      if (res.ok) {
        setNoteText("");
        refresh();
      } else {
        toast.error(res.error ?? "Could not add note");
      }
    });
  }

  function handleDelete() {
    if (!lead) return;
    if (!window.confirm("Delete this lead?")) return;
    startTransition(async () => {
      const res = await deleteLeadAction(lead.id);
      if (res.ok) {
        toast.success("Lead deleted.");
        onChanged?.();
        onClose();
      } else {
        toast.error(res.error ?? "Could not delete");
      }
    });
  }

  return (
    <Drawer open={!!leadId} onClose={onClose}>
      {loading || !lead ? (
        <div className="p-6 text-muted text-sm">Loading…</div>
      ) : (
        <>
          <div className="bg-navy text-white p-5">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-serif-brand text-xl">{lead.name}</h3>
                <div className="text-[#C6CCD8] text-[13px] mt-0.5">
                  📞 {lead.phone || "—"} {lead.email ? ` · ✉ ${lead.email}` : ""}
                </div>
              </div>
              <button onClick={onClose} className="text-white text-lg">
                ✕
              </button>
            </div>
            <div className="mt-3 flex gap-2 flex-wrap">
              {lead.phone && (
                <a
                  className="bg-[#25D366] text-white text-xs font-semibold rounded-[9px] px-3.5 py-2"
                  target="_blank"
                  rel="noreferrer"
                  href={`https://wa.me/91${lead.phone}?text=${encodeURIComponent(
                    `Hi ${lead.name}, thanks for your interest in ${lead.properties?.title ?? "our properties"} — when can we talk?`
                  )}`}
                >
                  ● WhatsApp
                </a>
              )}
              {lead.phone && (
                <a href={`tel:${lead.phone}`} className="bg-gold text-navy text-xs font-semibold rounded-[9px] px-3.5 py-2">
                  📞 Call
                </a>
              )}
            </div>
          </div>

          <div className="p-5 overflow-y-auto flex-1">
            <span className="eyebrow eyebrow-grey">Interested in</span>
            <p className="font-semibold mt-1 mb-0.5">{lead.properties?.title ?? "General enquiry"}</p>
            <p className="text-muted text-[13px]">
              via {lead.source} · {new Date(lead.created_at).toLocaleDateString("en-IN")}
              {lead.visit_date ? ` · visit: ${lead.visit_date}` : ""}
            </p>
            {lead.message && <div className="bg-bg border border-line rounded-[10px] px-3 py-2.5 mt-2.5 text-sm">&quot;{lead.message}&quot;</div>}

            <label className="text-[12.5px] font-semibold block mt-3.5 mb-1">Pipeline stage</label>
            <select
              value={lead.stage}
              disabled={isPending}
              onChange={(e) => handleStageChange(e.target.value as LeadStage)}
              className="border border-line rounded-[9px] px-3 py-2 w-full"
            >
              {STAGES.map((s) => (
                <option key={s} value={s}>
                  {STAGE_LABELS[s]}
                </option>
              ))}
            </select>

            <label className="text-[12.5px] font-semibold block mt-3.5 mb-1">Rating</label>
            <select
              value={lead.rating ?? ""}
              disabled={isPending}
              onChange={(e) => handleFieldUpdate({ rating: (e.target.value || undefined) as LeadRating })}
              className="border border-line rounded-[9px] px-3 py-2 w-full"
            >
              <option value="">—</option>
              <option value="HOT">Hot</option>
              <option value="WARM">Warm</option>
              <option value="COLD">Cold</option>
            </select>

            <div className="grid grid-cols-2 gap-2.5 mt-3.5">
              <div>
                <label className="text-[12.5px] font-semibold block mb-1">Budget (₹)</label>
                <input
                  type="number"
                  defaultValue={lead.budget ?? ""}
                  onBlur={(e) => handleFieldUpdate({ budget: e.target.value ? Number(e.target.value) : null })}
                  className="border border-line rounded-[9px] px-3 py-2 w-full"
                />
              </div>
              <div>
                <label className="text-[12.5px] font-semibold block mb-1">Expected value (₹)</label>
                <input
                  type="number"
                  defaultValue={lead.expected_value ?? ""}
                  onBlur={(e) => handleFieldUpdate({ expectedValue: e.target.value ? Number(e.target.value) : null })}
                  className="border border-line rounded-[9px] px-3 py-2 w-full"
                />
              </div>
            </div>

            <label className="text-[12.5px] font-semibold block mt-3.5 mb-1">Next follow-up</label>
            <input
              type="date"
              defaultValue={lead.next_follow_up ?? ""}
              onChange={(e) => handleFieldUpdate({ nextFollowUp: e.target.value || null })}
              className="border border-line rounded-[9px] px-3 py-2 w-full"
            />

            <label className="text-[12.5px] font-semibold block mt-3.5 mb-1">Site visit date</label>
            <input
              type="date"
              defaultValue={lead.visit_date ?? ""}
              onChange={(e) => handleFieldUpdate({ visitDate: e.target.value || null })}
              className="border border-line rounded-[9px] px-3 py-2 w-full"
            />

            <label className="text-[12.5px] font-semibold block mt-3.5 mb-1">Notes &amp; timeline</label>
            <div className="space-y-1.5 max-h-[240px] overflow-y-auto">
              {activities.map((a) => (
                <div key={a.id} className="bg-bg border border-line rounded-[10px] px-3 py-2 text-[13.5px]">
                  <div className="font-mono-brand text-[10px] text-muted mb-0.5">
                    {new Date(a.created_at).toLocaleString("en-IN", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}{" "}
                    · {a.type}
                  </div>
                  {a.text}
                </div>
              ))}
              {activities.length === 0 && <p className="text-muted text-sm">No notes yet.</p>}
            </div>
            <div className="flex gap-2 mt-2.5">
              <input
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="e.g. Called — will visit Sunday 11 AM"
                className="border border-line rounded-[9px] px-3 py-2 flex-1"
              />
              <button
                onClick={handleAddNote}
                disabled={isPending}
                className="bg-navy text-white font-semibold rounded-[9px] px-3.5 py-2 text-sm"
              >
                Add
              </button>
            </div>

            <button
              onClick={handleDelete}
              disabled={isPending}
              className="bg-red-bg text-red font-semibold rounded-[10px] px-3.5 py-2.5 text-sm mt-6 w-full"
            >
              Delete lead
            </button>
          </div>
        </>
      )}
    </Drawer>
  );
}
