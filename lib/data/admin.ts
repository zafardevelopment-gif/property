import { createClient } from "@/lib/supabase/server";
import type { Activity, Lead, Property, PropertyImage } from "@/lib/supabase/types";

export interface PropertyWithImages extends Property {
  property_images: PropertyImage[];
}

export interface LeadWithProperty extends Lead {
  properties: Pick<Property, "id" | "title" | "slug"> | null;
}

export interface ActivityWithLead extends Activity {
  leads: Pick<Lead, "id" | "name"> | null;
}

/** All properties (any status) for the admin properties table. */
export async function getAdminProperties(tenantId: string): Promise<PropertyWithImages[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("properties")
    .select("*, property_images(*)")
    .eq("tenant_id", tenantId)
    .order("created_at", { ascending: false });
  return (data as PropertyWithImages[]) ?? [];
}

export async function getAdminPropertyById(
  tenantId: string,
  id: string
): Promise<PropertyWithImages | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("properties")
    .select("*, property_images(*)")
    .eq("tenant_id", tenantId)
    .eq("id", id)
    .single();
  return (data as unknown as PropertyWithImages) ?? null;
}

/** Minimal property list for select dropdowns (manual lead form, filters, etc). */
export async function getPropertyOptions(
  tenantId: string
): Promise<Pick<Property, "id" | "title" | "locality">[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("properties")
    .select("id, title, locality")
    .eq("tenant_id", tenantId)
    .order("title");
  return data ?? [];
}

export async function getAdminLeads(tenantId: string): Promise<LeadWithProperty[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("leads")
    .select("*, properties(id, title, slug)")
    .eq("tenant_id", tenantId)
    .order("created_at", { ascending: false });
  return (data as LeadWithProperty[]) ?? [];
}

export async function getLeadById(tenantId: string, leadId: string): Promise<LeadWithProperty | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("leads")
    .select("*, properties(id, title, slug)")
    .eq("tenant_id", tenantId)
    .eq("id", leadId)
    .single();
  return (data as unknown as LeadWithProperty) ?? null;
}

export async function getLeadActivities(tenantId: string, leadId: string): Promise<Activity[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("activities")
    .select("*")
    .eq("tenant_id", tenantId)
    .eq("lead_id", leadId)
    .order("created_at", { ascending: false });
  return data ?? [];
}

/** Latest activities across all leads, joined with lead name, for the dashboard feed. */
export async function getRecentActivities(
  tenantId: string,
  limit = 10
): Promise<ActivityWithLead[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("activities")
    .select("*, leads(id, name)")
    .eq("tenant_id", tenantId)
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data as ActivityWithLead[]) ?? [];
}

export interface Profile {
  id: string;
  name: string;
}

export async function getTenantProfiles(tenantId: string): Promise<Profile[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("id, name")
    .eq("tenant_id", tenantId)
    .order("name");
  return data ?? [];
}
