"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { updateSettingsAction } from "@/app/actions/admin-settings";
import type { StatItem } from "@/lib/supabase/types";

export function StatsSection({ stats: initialStats }: { stats: StatItem[] }) {
  const [stats, setStats] = useState<StatItem[]>(initialStats);
  const [submitting, setSubmitting] = useState(false);

  function update(i: number, field: keyof StatItem, value: string) {
    setStats((prev) => prev.map((s, idx) => (idx === i ? { ...s, [field]: value } : s)));
  }

  function addRow() {
    setStats((prev) => [...prev, { label: "New stat", value: "0" }]);
  }

  function removeRow(i: number) {
    setStats((prev) => prev.filter((_, idx) => idx !== i));
  }

  async function handleSave() {
    setSubmitting(true);
    const res = await updateSettingsAction({ stats });
    setSubmitting(false);
    if (res.ok) toast.success("Stats saved.");
    else toast.error(res.error ?? "Could not save");
  }

  return (
    <div className="bg-white border border-line rounded-[14px] p-6 max-w-[640px] mb-5">
      <h3 className="font-serif-brand text-xl mb-1">Stats strip</h3>
      <p className="text-muted text-sm mb-3.5">Shown below the homepage hero.</p>

      <div className="space-y-2.5">
        {stats.map((s, i) => (
          <div key={i} className="flex gap-2 items-center">
            <input value={s.value} onChange={(e) => update(i, "value", e.target.value)} placeholder="500+" className="border border-line rounded-[9px] px-3 py-2 w-24 text-sm" />
            <input value={s.label} onChange={(e) => update(i, "label", e.target.value)} placeholder="Properties Listed" className="border border-line rounded-[9px] px-3 py-2 flex-1 text-sm" />
            <button onClick={() => removeRow(i)} className="bg-red-bg text-red rounded-[8px] px-2.5 py-2 text-xs font-semibold">
              ✕
            </button>
          </div>
        ))}
      </div>
      <button onClick={addRow} className="text-sm text-gold-dark font-semibold mt-2.5">
        + Add stat
      </button>
      <div className="mt-4">
        <button onClick={handleSave} disabled={submitting} className="bg-navy text-white font-semibold rounded-[10px] px-[18px] py-[11px] text-sm">
          Save stats
        </button>
      </div>
    </div>
  );
}
