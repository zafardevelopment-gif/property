"use client";

import { useState, useTransition } from "react";
import toast from "react-hot-toast";
import { updatePropertyStatusAction } from "@/app/actions/admin-properties";
import type { PropertyStatus } from "@/lib/supabase/types";

export function PropertyStatusToggle({ propertyId, status }: { propertyId: string; status: PropertyStatus }) {
  const [value, setValue] = useState(status);
  const [isPending, startTransition] = useTransition();

  function toggle() {
    const next: PropertyStatus = value === "ACTIVE" ? "SOLD" : "ACTIVE";
    setValue(next);
    startTransition(async () => {
      const res = await updatePropertyStatusAction(propertyId, next);
      if (!res.ok) {
        toast.error(res.error ?? "Could not update status");
        setValue(status);
      }
    });
  }

  return (
    <button
      disabled={isPending}
      onClick={toggle}
      className={`text-[11px] font-mono-brand font-bold rounded-full px-2.5 py-1 ${
        value === "ACTIVE" ? "bg-green-bg text-green" : "bg-red-bg text-red"
      }`}
    >
      {value === "ACTIVE" ? "● Active" : value === "SOLD" ? "Sold" : "Draft"}
    </button>
  );
}
