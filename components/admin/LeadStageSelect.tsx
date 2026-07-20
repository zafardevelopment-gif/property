"use client";

import { useState, useTransition } from "react";
import toast from "react-hot-toast";
import { updateLeadStageAction } from "@/app/actions/admin-leads";
import type { LeadStage } from "@/lib/supabase/types";

const STAGES: LeadStage[] = ["NEW", "CONTACTED", "SITE_VISIT", "NEGOTIATION", "CLOSED_WON", "CLOSED_LOST"];

const STAGE_LABELS: Record<LeadStage, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  SITE_VISIT: "Site Visit",
  NEGOTIATION: "Negotiation",
  CLOSED_WON: "Closed Won",
  CLOSED_LOST: "Closed Lost",
};

export function LeadStageSelect({ leadId, stage }: { leadId: string; stage: LeadStage }) {
  const [value, setValue] = useState(stage);
  const [isPending, startTransition] = useTransition();

  function handleChange(next: LeadStage) {
    let lostReason: string | undefined;
    if (next === "CLOSED_LOST") {
      lostReason = window.prompt("Reason for losing this lead? (optional)") ?? undefined;
    }
    setValue(next);
    startTransition(async () => {
      const res = await updateLeadStageAction(leadId, next, lostReason);
      if (res.ok) {
        toast.success(`Moved to ${STAGE_LABELS[next]}`);
      } else {
        toast.error(res.error ?? "Could not update stage");
        setValue(stage);
      }
    });
  }

  return (
    <select
      value={value}
      disabled={isPending}
      onClick={(e) => e.stopPropagation()}
      onChange={(e) => handleChange(e.target.value as LeadStage)}
      className="border border-line rounded-[9px] px-2 py-1.5 text-xs bg-white"
    >
      {STAGES.map((s) => (
        <option key={s} value={s}>
          {STAGE_LABELS[s]}
        </option>
      ))}
    </select>
  );
}

export { STAGES, STAGE_LABELS };
