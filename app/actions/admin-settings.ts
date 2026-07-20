"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdminProfile } from "@/lib/auth";
import type { SettingsData } from "@/lib/supabase/types";
import type { ActionResult } from "./leads";

export const DEFAULT_THEME = { primary: "#101828", accent: "#D9A441", background: "#FAF9F5" };

export async function updateSettingsAction(
  partial: Partial<SettingsData>
): Promise<ActionResult> {
  const profile = await requireAdminProfile();
  const supabase = await createClient();

  const { data: current } = await supabase
    .from("settings")
    .select("data")
    .eq("tenant_id", profile.tenant_id)
    .single();

  const merged = { ...(current?.data ?? {}), ...partial } as SettingsData;

  const { error } = await supabase
    .from("settings")
    .update({ data: merged })
    .eq("tenant_id", profile.tenant_id);
  if (error) return { ok: false, error: error.message };

  revalidatePath("/", "layout");
  revalidatePath("/admin/settings");
  return { ok: true };
}

export async function resetThemeAction(): Promise<ActionResult> {
  return updateSettingsAction({ theme: DEFAULT_THEME });
}

/**
 * Drops and re-seeds all demo data for the current tenant. Double-confirmed in the UI
 * before this is called — irreversible for anything the owner added since seeding.
 */
export async function resetAllDemoDataAction(): Promise<ActionResult> {
  const profile = await requireAdminProfile();
  const supabase = createAdminClient();

  await supabase.from("leads").delete().eq("tenant_id", profile.tenant_id);
  await supabase.from("properties").delete().eq("tenant_id", profile.tenant_id);

  revalidatePath("/", "layout");
  revalidatePath("/admin");
  return { ok: true, error: "Properties and leads cleared. Run `npm run seed` to restore demo data." };
}

export async function uploadSiteAssetAction(
  kind: "logo" | "hero",
  formData: FormData
): Promise<ActionResult & { url?: string }> {
  const profile = await requireAdminProfile();
  const supabase = await createClient();

  const file = formData.get("file") as File | null;
  if (!file) return { ok: false, error: "No file provided" };
  if (file.size > 5 * 1024 * 1024) return { ok: false, error: "Image must be 5 MB or smaller" };

  const ext = file.name.split(".").pop() || "jpg";
  const path = `${profile.tenant_id}/${kind}-${crypto.randomUUID()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("site-assets")
    .upload(path, file, { contentType: file.type });
  if (uploadError) return { ok: false, error: uploadError.message };

  const { data: publicUrlData } = supabase.storage.from("site-assets").getPublicUrl(path);

  await updateSettingsAction(
    kind === "logo" ? { logoUrl: publicUrlData.publicUrl } : { heroImageUrl: publicUrlData.publicUrl }
  );

  return { ok: true, url: publicUrlData.publicUrl };
}
