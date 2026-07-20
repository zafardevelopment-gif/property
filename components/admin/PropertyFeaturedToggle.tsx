"use client";

import { useState, useTransition } from "react";
import toast from "react-hot-toast";
import { toggleFeaturedAction } from "@/app/actions/admin-properties";

export function PropertyFeaturedToggle({ propertyId, featured }: { propertyId: string; featured: boolean }) {
  const [value, setValue] = useState(featured);
  const [isPending, startTransition] = useTransition();

  function toggle() {
    const next = !value;
    setValue(next);
    startTransition(async () => {
      const res = await toggleFeaturedAction(propertyId, next);
      if (!res.ok) {
        toast.error(res.error ?? "Could not update");
        setValue(featured);
      }
    });
  }

  return (
    <button
      disabled={isPending}
      onClick={toggle}
      className={`text-[11px] font-mono-brand font-bold rounded-full px-2.5 py-1 ${
        value ? "bg-gold-soft text-[#8a6a1e]" : "bg-red-bg/40 text-muted"
      }`}
    >
      {value ? "★ Featured" : "—"}
    </button>
  );
}
