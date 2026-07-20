import type { ReactNode } from "react";
import { requireAdminProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { Sidebar } from "@/components/admin/Sidebar";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const profile = await requireAdminProfile();
  const supabase = await createClient();

  const { count } = await supabase
    .from("leads")
    .select("*", { count: "exact", head: true })
    .eq("tenant_id", profile.tenant_id)
    .eq("stage", "NEW");

  return (
    <div className="grid grid-cols-1 md:grid-cols-[236px_1fr] min-h-screen bg-bg">
      <Sidebar newLeadCount={count ?? 0} />
      <main className="p-4 sm:p-[28px_30px] overflow-x-hidden">{children}</main>
    </div>
  );
}
