import { notFound } from "next/navigation";
import { requireAdminProfile } from "@/lib/auth";
import { getAdminPropertyById } from "@/lib/data/admin";
import { PropertyForm } from "@/components/admin/PropertyForm";

export default async function EditPropertyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await requireAdminProfile();
  const property = await getAdminPropertyById(profile.tenant_id, id);

  if (!property) notFound();

  return (
    <div>
      <h1 className="font-serif-brand text-[27px] mb-[22px]">Edit Property</h1>
      <PropertyForm property={property} />
    </div>
  );
}
