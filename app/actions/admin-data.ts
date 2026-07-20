"use server";

import { requireAdminProfile } from "@/lib/auth";
import { getLeadActivities, getLeadById } from "@/lib/data/admin";
import type { Activity } from "@/lib/supabase/types";
import type { LeadWithProperty } from "@/lib/data/admin";

/**
 * Thin read-only server action so client components (the lead drawer) can fetch a
 * single lead + its activity timeline without a full page navigation. Data-fetching
 * for Server Components should still go through lib/data/admin.ts directly — this
 * exists only because the drawer is a client component driven by a `?lead=` query param.
 */
export async function getLeadDetailAction(
  leadId: string
): Promise<{ lead: LeadWithProperty | null; activities: Activity[] }> {
  const profile = await requireAdminProfile();
  const [lead, activities] = await Promise.all([
    getLeadById(profile.tenant_id, leadId),
    getLeadActivities(profile.tenant_id, leadId),
  ]);
  return { lead, activities };
}
