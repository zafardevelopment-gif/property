"use client";

import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { bulkDeleteLeadsAction, bulkUpdateStageAction } from "@/app/actions/admin-leads";
import { STAGES, STAGE_LABELS } from "@/components/admin/LeadStageSelect";
import type { LeadWithProperty } from "@/lib/data/admin";
import type { LeadRating, LeadStage } from "@/lib/supabase/types";

export function LeadsListView({
  leads,
  onCardClick,
  onChanged,
}: {
  leads: LeadWithProperty[];
  onCardClick: (leadId: string) => void;
  onChanged: () => void;
}) {
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState<LeadStage | "ALL">("ALL");
  const [sourceFilter, setSourceFilter] = useState<string>("ALL");
  const [ratingFilter, setRatingFilter] = useState<LeadRating | "ALL">("ALL");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const sources = useMemo(() => Array.from(new Set(leads.map((l) => l.source))), [leads]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      if (stageFilter !== "ALL" && l.stage !== stageFilter) return false;
      if (sourceFilter !== "ALL" && l.source !== sourceFilter) return false;
      if (ratingFilter !== "ALL" && l.rating !== ratingFilter) return false;
      if (q && !`${l.name} ${l.phone ?? ""}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [leads, search, stageFilter, sourceFilter, ratingFilter]);

  function toggleSelect(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleSelectAll() {
    setSelected((prev) => (prev.size === filtered.length ? new Set() : new Set(filtered.map((l) => l.id))));
  }

  async function handleBulkStage(stage: LeadStage) {
    if (selected.size === 0) return;
    const res = await bulkUpdateStageAction(Array.from(selected), stage);
    if (res.ok) {
      toast.success(`Moved ${selected.size} leads to ${STAGE_LABELS[stage]}`);
      setSelected(new Set());
      onChanged();
    } else {
      toast.error(res.error ?? "Could not update");
    }
  }

  async function handleBulkDelete() {
    if (selected.size === 0) return;
    if (!window.confirm(`Delete ${selected.size} leads? This cannot be undone.`)) return;
    const res = await bulkDeleteLeadsAction(Array.from(selected));
    if (res.ok) {
      toast.success(`Deleted ${selected.size} leads`);
      setSelected(new Set());
      onChanged();
    } else {
      toast.error(res.error ?? "Could not delete");
    }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2.5 mb-4">
        <input
          placeholder="Search name or phone…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border border-line rounded-[9px] px-3 py-2 text-sm flex-1 min-w-[180px]"
        />
        <select value={stageFilter} onChange={(e) => setStageFilter(e.target.value as LeadStage | "ALL")} className="border border-line rounded-[9px] px-3 py-2 text-sm">
          <option value="ALL">All stages</option>
          {STAGES.map((s) => (
            <option key={s} value={s}>
              {STAGE_LABELS[s]}
            </option>
          ))}
        </select>
        <select value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)} className="border border-line rounded-[9px] px-3 py-2 text-sm">
          <option value="ALL">All sources</option>
          {sources.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select value={ratingFilter} onChange={(e) => setRatingFilter(e.target.value as LeadRating | "ALL")} className="border border-line rounded-[9px] px-3 py-2 text-sm">
          <option value="ALL">All ratings</option>
          <option value="HOT">Hot</option>
          <option value="WARM">Warm</option>
          <option value="COLD">Cold</option>
        </select>
      </div>

      {selected.size > 0 && (
        <div className="flex flex-wrap items-center gap-2 bg-gold-soft border border-gold rounded-[10px] px-3 py-2 mb-3 text-sm">
          <span>{selected.size} selected</span>
          <select
            onChange={(e) => {
              if (e.target.value) void handleBulkStage(e.target.value as LeadStage);
              e.target.value = "";
            }}
            className="border border-line rounded-[8px] px-2 py-1 text-xs"
            defaultValue=""
          >
            <option value="" disabled>
              Move to stage…
            </option>
            {STAGES.map((s) => (
              <option key={s} value={s}>
                {STAGE_LABELS[s]}
              </option>
            ))}
          </select>
          <button onClick={handleBulkDelete} className="bg-red-bg text-red rounded-[8px] px-2.5 py-1 text-xs font-semibold">
            Delete selected
          </button>
        </div>
      )}

      <div className="bg-white border border-line rounded-[14px] p-4 overflow-x-auto">
        <table className="w-full text-[13.5px] border-collapse">
          <thead>
            <tr>
              <th className="px-2 py-2 border-b border-line">
                <input type="checkbox" checked={selected.size === filtered.length && filtered.length > 0} onChange={toggleSelectAll} />
              </th>
              {["Lead", "Property", "Source", "Stage", "Rating", "Follow-up"].map((h) => (
                <th key={h} className="font-mono-brand text-[10.5px] tracking-[.1em] uppercase text-muted text-left px-2.5 py-2 border-b border-line">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((l) => (
              <tr key={l.id} className="hover:bg-[#FBFAF6] cursor-pointer" onClick={() => onCardClick(l.id)}>
                <td className="px-2 py-2.5 border-b border-[#F0EEE6]" onClick={(e) => e.stopPropagation()}>
                  <input type="checkbox" checked={selected.has(l.id)} onChange={() => toggleSelect(l.id)} />
                </td>
                <td className="px-2.5 py-2.5 border-b border-[#F0EEE6]">
                  <b>{l.name}</b>
                  <br />
                  <span className="text-muted text-xs">{l.phone || l.email || "—"}</span>
                </td>
                <td className="px-2.5 py-2.5 border-b border-[#F0EEE6] text-xs">{l.properties?.title ?? "General enquiry"}</td>
                <td className="px-2.5 py-2.5 border-b border-[#F0EEE6] text-xs">{l.source}</td>
                <td className="px-2.5 py-2.5 border-b border-[#F0EEE6] text-xs">{STAGE_LABELS[l.stage]}</td>
                <td className="px-2.5 py-2.5 border-b border-[#F0EEE6] text-xs">{l.rating ?? "—"}</td>
                <td className="px-2.5 py-2.5 border-b border-[#F0EEE6] text-xs">{l.next_follow_up ?? "—"}</td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="text-muted text-sm py-6 text-center">
                  No leads match these filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
