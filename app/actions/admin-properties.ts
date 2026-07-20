"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdminProfile } from "@/lib/auth";
import { propertySchema, type PropertyInput } from "@/lib/validation/schemas";
import { slugify } from "@/lib/format";
import type { ActionResult } from "./leads";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

export async function upsertPropertyAction(
  input: PropertyInput,
  propertyId?: string
): Promise<ActionResult & { id?: string }> {
  const parsed = propertySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message };

  const profile = await requireAdminProfile();
  const supabase = await createClient();
  const data = parsed.data;

  const payload = {
    tenant_id: profile.tenant_id,
    title: data.title,
    type: data.type,
    purpose: data.purpose,
    price: data.price,
    locality: data.locality,
    city: data.city,
    sqft: data.sqft ?? null,
    beds: data.beds,
    baths: data.baths,
    furnishing: data.furnishing ?? null,
    description: data.description ?? null,
    amenities: data.amenities,
    specs: data.specs,
    featured: data.featured,
    status: data.status,
    fair_tag: data.fairTag,
  };

  if (propertyId) {
    const { error } = await supabase.from("properties").update(payload).eq("id", propertyId);
    if (error) return { ok: false, error: error.message };
    revalidatePath("/admin/properties");
    revalidatePath("/");
    return { ok: true, id: propertyId };
  }

  const baseSlug = slugify(data.title);
  let slug = baseSlug;
  let suffix = 1;
  while (true) {
    const { data: existing } = await supabase
      .from("properties")
      .select("id")
      .eq("tenant_id", profile.tenant_id)
      .eq("slug", slug)
      .maybeSingle();
    if (!existing) break;
    slug = `${baseSlug}-${++suffix}`;
  }

  const { data: created, error } = await supabase
    .from("properties")
    .insert({ ...payload, slug, verified: true, match_score: 80 + Math.floor(Math.random() * 15) })
    .select()
    .single();
  if (error) return { ok: false, error: error.message };

  revalidatePath("/admin/properties");
  revalidatePath("/");
  return { ok: true, id: created.id };
}

export async function toggleFeaturedAction(propertyId: string, featured: boolean): Promise<ActionResult> {
  await requireAdminProfile();
  const supabase = await createClient();
  const { error } = await supabase.from("properties").update({ featured }).eq("id", propertyId);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/properties");
  revalidatePath("/");
  return { ok: true };
}

export async function updatePropertyStatusAction(
  propertyId: string,
  status: "ACTIVE" | "SOLD" | "DRAFT"
): Promise<ActionResult> {
  await requireAdminProfile();
  const supabase = await createClient();
  const { error } = await supabase.from("properties").update({ status }).eq("id", propertyId);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/properties");
  revalidatePath("/");
  return { ok: true };
}

export async function deletePropertyAction(propertyId: string): Promise<ActionResult> {
  const profile = await requireAdminProfile();
  const supabase = await createClient();

  const { data: images } = await supabase
    .from("property_images")
    .select("storage_path")
    .eq("property_id", propertyId);

  if (images && images.length > 0) {
    const paths = images.map((i) => i.storage_path).filter((p) => !p.startsWith("seed/"));
    if (paths.length > 0) {
      await supabase.storage.from("property-images").remove(paths);
    }
  }

  const { error } = await supabase.from("properties").delete().eq("id", propertyId);
  if (error) return { ok: false, error: error.message };

  void profile;
  revalidatePath("/admin/properties");
  revalidatePath("/");
  return { ok: true };
}

export async function uploadPropertyImageAction(
  propertyId: string,
  formData: FormData
): Promise<ActionResult> {
  const profile = await requireAdminProfile();
  const supabase = await createClient();

  const file = formData.get("file") as File | null;
  if (!file) return { ok: false, error: "No file provided" };
  if (file.size > MAX_IMAGE_BYTES) return { ok: false, error: "Image must be 5 MB or smaller" };
  if (!ALLOWED_TYPES.includes(file.type)) return { ok: false, error: "Unsupported image type" };

  const ext = file.name.split(".").pop() || "jpg";
  const path = `${profile.tenant_id}/${propertyId}/${crypto.randomUUID()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("property-images")
    .upload(path, file, { contentType: file.type });
  if (uploadError) return { ok: false, error: uploadError.message };

  const { data: publicUrlData } = supabase.storage.from("property-images").getPublicUrl(path);

  const { count } = await supabase
    .from("property_images")
    .select("*", { count: "exact", head: true })
    .eq("property_id", propertyId);

  const { error: insertError } = await supabase.from("property_images").insert({
    tenant_id: profile.tenant_id,
    property_id: propertyId,
    storage_path: path,
    public_url: publicUrlData.publicUrl,
    sort_order: count ?? 0,
    is_primary: (count ?? 0) === 0,
  });
  if (insertError) return { ok: false, error: insertError.message };

  revalidatePath("/admin/properties");
  return { ok: true };
}

export async function deletePropertyImageAction(imageId: string): Promise<ActionResult> {
  await requireAdminProfile();
  const supabase = await createClient();

  const { data: image } = await supabase
    .from("property_images")
    .select("storage_path")
    .eq("id", imageId)
    .single();

  if (image && !image.storage_path.startsWith("seed/")) {
    await supabase.storage.from("property-images").remove([image.storage_path]);
  }

  const { error } = await supabase.from("property_images").delete().eq("id", imageId);
  if (error) return { ok: false, error: error.message };

  revalidatePath("/admin/properties");
  return { ok: true };
}

export async function reorderPropertyImagesAction(
  orderedImageIds: string[]
): Promise<ActionResult> {
  await requireAdminProfile();
  const supabase = await createClient();

  for (let i = 0; i < orderedImageIds.length; i++) {
    await supabase
      .from("property_images")
      .update({ sort_order: i, is_primary: i === 0 })
      .eq("id", orderedImageIds[i]);
  }

  revalidatePath("/admin/properties");
  return { ok: true };
}
