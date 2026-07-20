import { createClient } from "@/lib/supabase/server";
import { resolveTenant } from "@/lib/tenant";
import type { Property, PropertyImage, SettingsData } from "@/lib/supabase/types";

export interface PropertyWithImages extends Property {
  property_images: PropertyImage[];
}

export async function getSettings(): Promise<SettingsData | null> {
  const tenant = await resolveTenant();
  if (!tenant) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("settings")
    .select("data")
    .eq("tenant_id", tenant.id)
    .single();
  return (data?.data as SettingsData) ?? null;
}

export async function getActiveProperties(): Promise<PropertyWithImages[]> {
  const tenant = await resolveTenant();
  if (!tenant) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("properties")
    .select("*, property_images(*)")
    .eq("tenant_id", tenant.id)
    .eq("status", "ACTIVE")
    .order("created_at", { ascending: false });
  return (data as PropertyWithImages[]) ?? [];
}

export async function getPropertyBySlug(slug: string): Promise<PropertyWithImages | null> {
  const tenant = await resolveTenant();
  if (!tenant) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("properties")
    .select("*, property_images(*)")
    .eq("tenant_id", tenant.id)
    .eq("slug", slug)
    .eq("status", "ACTIVE")
    .single();
  return (data as unknown as PropertyWithImages) ?? null;
}
