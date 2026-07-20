import { requireAdminProfile } from "@/lib/auth";
import { getAdminLeads } from "@/lib/data/admin";
import { VisitsPageClient } from "@/components/admin/VisitsPageClient";

export default async function AdminVisitsPage() {
  const profile = await requireAdminProfile();
  const leads = await getAdminLeads(profile.tenant_id);
  const visits = leads.filter((l) => !!l.visit_date);

  return (
    <div>
      <h1 className="font-serif-brand text-[27px] mb-[22px]">Site Visits</h1>
      <VisitsPageClient visits={visits} />
    </div>
  );
}
