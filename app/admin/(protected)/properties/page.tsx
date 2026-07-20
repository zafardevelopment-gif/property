import Link from "next/link";
import { requireAdminProfile } from "@/lib/auth";
import { getAdminProperties } from "@/lib/data/admin";
import { formatPrice } from "@/lib/format";
import { PropertyStatusToggle } from "@/components/admin/PropertyStatusToggle";
import { PropertyFeaturedToggle } from "@/components/admin/PropertyFeaturedToggle";
import { DeletePropertyButton } from "@/components/admin/DeletePropertyButton";

const TYPE_NAMES: Record<string, string> = {
  FLAT: "Flat / Apartment",
  PLOT: "Plot",
  VILLA: "Villa / House",
  SHOP: "Shop / Office",
};

export default async function AdminPropertiesPage() {
  const profile = await requireAdminProfile();
  const properties = await getAdminProperties(profile.tenant_id);

  return (
    <div>
      <div className="flex items-center gap-3.5 mb-[22px] flex-wrap">
        <h1 className="font-serif-brand text-[27px]">Properties</h1>
        <div className="ml-auto">
          <Link
            href="/admin/properties/new"
            className="inline-flex items-center gap-2 font-semibold rounded-[10px] px-[18px] py-[11px] text-sm bg-gold text-navy"
          >
            ＋ Add Property
          </Link>
        </div>
      </div>

      <div className="bg-white border border-line rounded-[14px] p-5 overflow-x-auto">
        <table className="w-full text-[13.5px] border-collapse">
          <thead>
            <tr>
              {["", "Property", "Type", "Price", "Status", "Featured", ""].map((h, i) => (
                <th
                  key={i}
                  className="font-mono-brand text-[10.5px] tracking-[.1em] uppercase text-muted text-left px-2.5 py-2 border-b border-line"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {properties.map((p) => {
              const primary = p.property_images?.find((i) => i.is_primary) ?? p.property_images?.[0];
              return (
                <tr key={p.id} className="hover:bg-[#FBFAF6]">
                  <td className="px-2.5 py-2.5 border-b border-[#F0EEE6]">
                    {primary ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={primary.public_url} alt="" className="w-[58px] h-[42px] object-cover rounded-lg" />
                    ) : (
                      <div className="w-[58px] h-[42px] rounded-lg bg-line" />
                    )}
                  </td>
                  <td className="px-2.5 py-2.5 border-b border-[#F0EEE6]">
                    <b>{p.title}</b>
                    <br />
                    <span className="text-muted text-xs">
                      ◈ {p.locality} · {p.sqft ?? "—"} sqft
                    </span>
                  </td>
                  <td className="px-2.5 py-2.5 border-b border-[#F0EEE6]">
                    {TYPE_NAMES[p.type]}
                    <br />
                    <span className="text-muted text-xs">{p.purpose === "RENT" ? "Rent" : "Sale"}</span>
                  </td>
                  <td className="px-2.5 py-2.5 border-b border-[#F0EEE6]">
                    <b>{formatPrice(p.price, p.purpose)}</b>
                  </td>
                  <td className="px-2.5 py-2.5 border-b border-[#F0EEE6]">
                    <PropertyStatusToggle propertyId={p.id} status={p.status} />
                  </td>
                  <td className="px-2.5 py-2.5 border-b border-[#F0EEE6]">
                    <PropertyFeaturedToggle propertyId={p.id} featured={p.featured} />
                  </td>
                  <td className="px-2.5 py-2.5 border-b border-[#F0EEE6] whitespace-nowrap">
                    <Link
                      href={`/admin/properties/${p.id}/edit`}
                      className="bg-white border border-line rounded-[10px] px-3 py-1.5 text-xs mr-1.5 inline-block"
                    >
                      Edit
                    </Link>
                    <DeletePropertyButton propertyId={p.id} />
                  </td>
                </tr>
              );
            })}
            {properties.length === 0 && (
              <tr>
                <td colSpan={7} className="text-muted text-sm py-6 text-center">
                  No properties yet. Add your first listing.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
