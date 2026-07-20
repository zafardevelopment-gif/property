"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdminProfile } from "@/lib/auth";
import { activityCreateSchema } from "@/lib/validation/schemas";
import type { LeadStage, LeadRating } from "@/lib/supabase/types";
import type { ActionResult } from "./leads";

export async function updateLeadStageAction(
  leadId: string,
  stage: LeadStage,
  lostReason?: string
): Promise<ActionResult> {
  const profile = await requireAdminProfile();
  const supabase = await createClient();

  const { data: lead, error: fetchError } = await supabase
    .from("leads")
    .select("stage")
    .eq("id", leadId)
    .single();
  if (fetchError || !lead) return { ok: false, error: "Lead not found" };

  const { error } = await supabase
    .from("leads")
    .update({ stage, lost_reason: stage === "CLOSED_LOST" ? lostReason ?? null : null })
    .eq("id", leadId);
  if (error) return { ok: false, error: error.message };

  await supabase.from("activities").insert({
    tenant_id: profile.tenant_id,
    lead_id: leadId,
    type: "STAGE_CHANGE",
    text: `Stage changed from ${lead.stage} to ${stage}${lostReason ? ` — ${lostReason}` : ""}`,
    user_id: profile.id,
  });

  revalidatePath("/admin/leads");
  return { ok: true };
}

export async function updateLeadFieldsAction(
  leadId: string,
  fields: Partial<{
    rating: LeadRating;
    assignedTo: string | null;
    budget: number | null;
    expectedValue: number | null;
    nextFollowUp: string | null;
    visitDate: string | null;
  }>
): Promise<ActionResult> {
  await requireAdminProfile();
  const supabase = await createClient();

  const { error } = await supabase
    .from("leads")
    .update({
      rating: fields.rating,
      assigned_to: fields.assignedTo,
      budget: fields.budget,
      expected_value: fields.expectedValue,
      next_follow_up: fields.nextFollowUp,
      visit_date: fields.visitDate,
    })
    .eq("id", leadId);
  if (error) return { ok: false, error: error.message };

  revalidatePath("/admin/leads");
  return { ok: true };
}

export async function addActivityAction(input: {
  leadId: string;
  type: "NOTE" | "CALL" | "WHATSAPP" | "EMAIL" | "VISIT";
  text: string;
}): Promise<ActionResult> {
  const parsed = activityCreateSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message };

  const profile = await requireAdminProfile();
  const supabase = await createClient();

  const { error } = await supabase.from("activities").insert({
    tenant_id: profile.tenant_id,
    lead_id: parsed.data.leadId,
    type: parsed.data.type,
    text: parsed.data.text,
    user_id: profile.id,
  });
  if (error) return { ok: false, error: error.message };

  revalidatePath("/admin/leads");
  return { ok: true };
}

export async function createManualLeadAction(input: {
  name: string;
  phone?: string;
  email?: string;
  message?: string;
  propertyId?: string | null;
}): Promise<ActionResult> {
  const profile = await requireAdminProfile();
  const supabase = await createClient();

  const { data: lead, error } = await supabase
    .from("leads")
    .insert({
      tenant_id: profile.tenant_id,
      name: input.name,
      phone: input.phone || null,
      email: input.email || null,
      message: input.message || null,
      source: "MANUAL",
      property_id: input.propertyId || null,
      stage: "NEW",
    })
    .select()
    .single();
  if (error) return { ok: false, error: error.message };

  await supabase.from("activities").insert({
    tenant_id: profile.tenant_id,
    lead_id: lead.id,
    type: "SYSTEM",
    text: "Lead added manually.",
    user_id: profile.id,
  });

  revalidatePath("/admin/leads");
  return { ok: true };
}

export async function deleteLeadAction(leadId: string): Promise<ActionResult> {
  await requireAdminProfile();
  const supabase = await createClient();
  const { error } = await supabase.from("leads").delete().eq("id", leadId);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/leads");
  return { ok: true };
}

export async function bulkUpdateStageAction(
  leadIds: string[],
  stage: LeadStage
): Promise<ActionResult> {
  const profile = await requireAdminProfile();
  const supabase = await createClient();

  const { error } = await supabase.from("leads").update({ stage }).in("id", leadIds);
  if (error) return { ok: false, error: error.message };

  await supabase.from("activities").insert(
    leadIds.map((leadId) => ({
      tenant_id: profile.tenant_id,
      lead_id: leadId,
      type: "STAGE_CHANGE" as const,
      text: `Bulk-moved to ${stage}`,
      user_id: profile.id,
    }))
  );

  revalidatePath("/admin/leads");
  return { ok: true };
}

export async function bulkDeleteLeadsAction(leadIds: string[]): Promise<ActionResult> {
  await requireAdminProfile();
  const supabase = await createClient();
  const { error } = await supabase.from("leads").delete().in("id", leadIds);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/leads");
  return { ok: true };
}

export async function importLeadsAction(
  rows: { name: string; phone?: string; email?: string; source?: string }[]
): Promise<ActionResult> {
  const profile = await requireAdminProfile();
  const supabase = await createClient();

  const validSources = ["ENQUIRY", "SITE_VISIT", "ALERT", "LIST_WITH_US", "WHATSAPP", "WALK_IN", "MANUAL"];
  const inserts = rows
    .filter((r) => r.name?.trim())
    .map((r) => ({
      tenant_id: profile.tenant_id,
      name: r.name.trim(),
      phone: r.phone?.trim() || null,
      email: r.email?.trim() || null,
      source: (validSources.includes(r.source ?? "") ? r.source : "MANUAL") as
        | "ENQUIRY"
        | "SITE_VISIT"
        | "ALERT"
        | "LIST_WITH_US"
        | "WHATSAPP"
        | "WALK_IN"
        | "MANUAL",
      stage: "NEW" as const,
    }));

  if (inserts.length === 0) return { ok: false, error: "No valid rows to import" };

  const { error } = await supabase.from("leads").insert(inserts);
  if (error) return { ok: false, error: error.message };

  revalidatePath("/admin/leads");
  return { ok: true };
}
