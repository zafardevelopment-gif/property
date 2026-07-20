"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { resetThemeAction, updateSettingsAction } from "@/app/actions/admin-settings";
import type { SettingsData } from "@/lib/supabase/types";

export function AppearanceSection({ settings }: { settings: SettingsData }) {
  const [primary, setPrimary] = useState(settings.theme.primary);
  const [accent, setAccent] = useState(settings.theme.accent);
  const [background, setBackground] = useState(settings.theme.background);
  const [submitting, setSubmitting] = useState(false);

  async function handleSave() {
    setSubmitting(true);
    const res = await updateSettingsAction({ theme: { primary, accent, background } });
    setSubmitting(false);
    if (res.ok) toast.success("Theme saved.");
    else toast.error(res.error ?? "Could not save");
  }

  async function handleReset() {
    setSubmitting(true);
    const res = await resetThemeAction();
    setSubmitting(false);
    if (res.ok) {
      toast.success("Theme reset to default.");
      setPrimary("#101828");
      setAccent("#D9A441");
      setBackground("#FAF9F5");
    } else {
      toast.error(res.error ?? "Could not reset");
    }
  }

  return (
    <div className="bg-white border border-line rounded-[14px] p-6 max-w-[640px] mb-5">
      <h3 className="font-serif-brand text-xl mb-1">Appearance</h3>
      <p className="text-muted text-sm mb-3.5">Colors apply site-wide, live.</p>

      <div className="grid grid-cols-3 gap-3.5 mb-4">
        <ColorField label="Primary (navy)" value={primary} onChange={setPrimary} />
        <ColorField label="Accent (gold)" value={accent} onChange={setAccent} />
        <ColorField label="Background" value={background} onChange={setBackground} />
      </div>

      <div
        className="rounded-[12px] p-4 mb-4 border border-line"
        style={{ background }}
      >
        <div className="text-xs text-muted mb-2">Live preview</div>
        <div className="rounded-[10px] p-3 flex items-center gap-2" style={{ background: primary }}>
          <span className="font-serif-brand text-white">PRIME</span>
          <span style={{ color: accent }}>.</span>
          <span className="ml-auto text-xs font-semibold rounded-full px-3 py-1" style={{ background: accent, color: primary }}>
            Button
          </span>
        </div>
      </div>

      <div className="flex gap-2.5">
        <button onClick={handleSave} disabled={submitting} className="bg-navy text-white font-semibold rounded-[10px] px-[18px] py-[11px] text-sm">
          Save appearance
        </button>
        <button onClick={handleReset} disabled={submitting} className="bg-white border border-line rounded-[10px] px-[18px] py-[11px] text-sm font-semibold">
          Reset to default palette
        </button>
      </div>
    </div>
  );
}

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="text-[12.5px] font-semibold block mb-1">{label}</label>
      <div className="flex items-center gap-2">
        <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="w-10 h-10 border border-line rounded-lg" />
        <input value={value} onChange={(e) => onChange(e.target.value)} className="border border-line rounded-[9px] px-2 py-2 text-xs flex-1" />
      </div>
    </div>
  );
}
