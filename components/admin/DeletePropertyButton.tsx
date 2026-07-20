"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { deletePropertyAction } from "@/app/actions/admin-properties";

export function DeletePropertyButton({ propertyId }: { propertyId: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    if (!window.confirm("Delete this property? This cannot be undone.")) return;
    startTransition(async () => {
      const res = await deletePropertyAction(propertyId);
      if (res.ok) {
        toast.success("Property deleted.");
        router.refresh();
      } else {
        toast.error(res.error ?? "Could not delete");
      }
    });
  }

  return (
    <button
      disabled={isPending}
      onClick={handleDelete}
      className="bg-red-bg text-red font-semibold rounded-[10px] px-3 py-1.5 text-xs"
    >
      🗑
    </button>
  );
}
