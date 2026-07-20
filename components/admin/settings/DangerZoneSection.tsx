"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { resetAllDemoDataAction } from "@/app/actions/admin-settings";

export function DangerZoneSection() {
  const [submitting, setSubmitting] = useState(false);

  async function handleReset() {
    if (!window.confirm("Reset all demo data? This deletes ALL properties and leads for your account.")) return;
    if (!window.confirm("Are you absolutely sure? This cannot be undone.")) return;
    setSubmitting(true);
    const res = await resetAllDemoDataAction();
    setSubmitting(false);
    if (res.ok) {
      toast.success(res.error ?? "Demo data reset.");
    } else {
      toast.error(res.error ?? "Could not reset");
    }
  }

  return (
    <div className="bg-white border border-red/30 rounded-[14px] p-6 max-w-[640px] mb-5">
      <h3 className="font-serif-brand text-xl mb-1 text-red">Danger zone</h3>
      <p className="text-muted text-sm mb-3.5">
        Clears all properties and leads for your account. You&apos;ll need to re-run the seed script to restore demo data.
      </p>
      <button onClick={handleReset} disabled={submitting} className="bg-red-bg text-red font-semibold rounded-[10px] px-[18px] py-[11px] text-sm">
        Reset all demo data
      </button>
    </div>
  );
}
