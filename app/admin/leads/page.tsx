import { Suspense } from "react";
import { requireAdminProfile } from "@/lib/auth";
import { getAdminLeads, getPropertyOptions } from "@/lib/data/admin";
import { LeadsPageClient } from "@/components/admin/LeadsPageClient";

export default async function AdminLeadsPage() {
  const profile = await requireAdminProfile();
  const [leads, properties] = await Promise.all([
    getAdminLeads(profile.tenant_id),
    getPropertyOptions(profile.tenant_id),
  ]);

  return (
    <Suspense>
      <LeadsPageClient initialLeads={leads} properties={properties} />
    </Suspense>
  );
}
