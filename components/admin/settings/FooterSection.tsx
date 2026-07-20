"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { updateSettingsAction } from "@/app/actions/admin-settings";
import type { SettingsData } from "@/lib/supabase/types";

export function FooterSection({ settings }: { settings: SettingsData }) {
  const [footerAbout, setFooterAbout] = useState(settings.footerAbout);
  const [footerDisclaimer, setFooterDisclaimer] = useState(settings.footerDisclaimer);
  const [submitting, setSubmitting] = useState(false);

  async function handleSave() {
    setSubmitting(true);
    const res = await updateSettingsAction({ footerAbout, footerDisclaimer });
    setSubmitting(false);
    if (res.ok) toast.success("Footer saved.");
    else toast.error(res.error ?? "Could not save");
  }

  return (
    <div className="bg-white border border-line rounded-[14px] p-6 max-w-[640px] mb-5">
      <h3 className="font-serif-brand text-xl mb-3.5">Footer</h3>
      <label className="text-[12.5px] font-semibold block mb-1">About text</label>
      <textarea rows={2} value={footerAbout} onChange={(e) => setFooterAbout(e.target.value)} className="border border-line rounded-[9px] px-3 py-2.5 w-full mb-3.5" />
      <label className="text-[12.5px] font-semibold block mb-1">Disclaimer</label>
      <textarea rows={2} value={footerDisclaimer} onChange={(e) => setFooterDisclaimer(e.target.value)} className="border border-line rounded-[9px] px-3 py-2.5 w-full mb-3.5" />
      <button onClick={handleSave} disabled={submitting} className="bg-navy text-white font-semibold rounded-[10px] px-[18px] py-[11px] text-sm">
        Save footer
      </button>
    </div>
  );
}
