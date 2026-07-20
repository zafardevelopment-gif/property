"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { requireTenantId } from "@/lib/tenant";
import { leadCreateSchema, searchAlertSchema, type LeadCreateInput } from "@/lib/validation/schemas";

export interface ActionResult {
  ok: boolean;
  error?: string;
  duplicatePhone?: boolean;
}

/**
 * Public-facing lead creation (enquiry form, list-with-us, site-visit booking, alerts).
 * Uses the service-role client because anon RLS only grants a narrow INSERT policy on
 * `leads` — this keeps the duplicate-phone check and the auto-logged SYSTEM activity
 * atomic and free of extra round-trips through PostgREST policies.
 */
export async function createLeadAction(input: LeadCreateInput): Promise<ActionResult> {
  const parsed = leadCreateSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const tenantId = await requireTenantId();
  const supabase = createAdminClient();
  const data = parsed.data;

  let duplicatePhone = false;
  if (data.phone) {
    const { data: existing } = await supabase
      .from("leads")
      .select("id")
      .eq("tenant_id", tenantId)
      .eq("phone", data.phone)
      .limit(1)
      .maybeSingle();
    duplicatePhone = !!existing;
  }

  const { data: lead, error } = await supabase
    .from("leads")
    .insert({
      tenant_id: tenantId,
      name: data.name,
      phone: data.phone || null,
      email: data.email || null,
      message: data.message || null,
      source: data.source,
      property_id: data.propertyId || null,
      visit_date: data.visitDate || null,
      stage: data.source === "SITE_VISIT" ? "SITE_VISIT" : "NEW",
    })
    .select()
    .single();

  if (error) return { ok: false, error: error.message };

  await supabase.from("activities").insert({
    tenant_id: tenantId,
    lead_id: lead.id,
    type: "SYSTEM",
    text: `Lead created via ${data.source.replace("_", " ").toLowerCase()}.`,
  });

  return { ok: true, duplicatePhone };
}

export async function createSearchAlertAction(
  email: string,
  filters: Record<string, unknown>
): Promise<ActionResult> {
  const parsed = searchAlertSchema.safeParse({ email, filters });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid email" };
  }

  const tenantId = await requireTenantId();
  const supabase = createAdminClient();

  const { error } = await supabase.from("search_alerts").insert({
    tenant_id: tenantId,
    email: parsed.data.email,
    filters: parsed.data.filters,
  });
  if (error) return { ok: false, error: error.message };

  await createLeadAction({
    name: "Search alert subscriber",
    email: parsed.data.email,
    source: "ALERT",
    message: "Wants alerts for current search filters",
  });

  return { ok: true };
}
