import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPropertyBySlug, getSettings } from "@/lib/data/public";
import { formatPrice } from "@/lib/format";
import { Pill } from "@/components/ui/Pill";
import { PropertyGallery } from "@/components/site/PropertyGallery";
import { PropertyActionBar } from "@/components/site/PropertyActionBar";
import { PropertyTabs } from "@/components/site/PropertyTabs";
import { PropertyEnquiryForm } from "@/components/site/PropertyEnquiryForm";

const TYPE_NAMES: Record<string, string> = {
  FLAT: "Flat / Apartment",
  PLOT: "Plot",
  VILLA: "Villa / House",
  SHOP: "Shop / Office",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);
  if (!property) return { title: "Property not found" };

  const image = property.property_images?.find((i) => i.is_primary)?.public_url ?? property.property_images?.[0]?.public_url;

  return {
    title: `${property.title} — ${property.locality}`,
    description: property.description ?? `${property.title} in ${property.locality}. ${formatPrice(property.price, property.purpose)}.`,
    openGraph: {
      title: property.title,
      description: property.description ?? undefined,
      images: image ? [image] : undefined,
    },
  };
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [property, settings] = await Promise.all([getPropertyBySlug(slug), getSettings()]);

  if (!property) notFound();

  const city = settings?.city ?? property.city;
  const whatsapp = settings?.whatsapp ?? "";
  const priceStr = formatPrice(property.price, property.purpose);
  const subPrice =
    property.purpose === "RENT"
      ? "Deposit as per terms"
      : property.sqft
      ? `₹${Math.round(property.price / property.sqft).toLocaleString("en-IN")}/sqft`
      : "";

  return (
    <div className="wrap max-w-[1240px] mx-auto px-0 sm:px-[22px] py-0 sm:py-6">
      <div className="bg-white sm:rounded-[18px] overflow-hidden shadow-[0_14px_40px_rgba(16,24,40,.16)]">
        <div className="relative h-[280px] sm:h-[340px] bg-[#1c2333]">
          <PropertyGallery images={property.property_images} title={property.title} />
          <div className="absolute inset-0 bg-gradient-to-b from-[rgba(13,20,35,.18)] to-[rgba(13,20,35,.82)] pointer-events-none" />
          <div className="absolute left-4 right-4 sm:left-6 sm:right-6 bottom-4 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 text-white z-[2]">
            <div>
              {property.featured && <Pill variant="gold" className="mb-2">★ FEATURED</Pill>}
              <h2 className="font-serif-brand text-[26px] sm:text-[29px] font-bold">{property.title}</h2>
              <div className="text-[#C6CCD8] text-[13.5px] mt-1">
                ◈ {property.locality}, {city} · {TYPE_NAMES[property.type]}
              </div>
            </div>
            <div className="font-serif-brand text-[26px] sm:text-[30px] font-bold text-right whitespace-nowrap">
              {priceStr}
              <small className="font-sans text-[13px] font-normal text-[#C6CCD8] block">{subPrice}</small>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <PropertyActionBar property={property} whatsapp={whatsapp} />
          <div className="flex items-center gap-3 px-4 sm:px-6 pb-3 sm:pb-0 sm:ml-auto">
            <Pill variant={property.fair_tag === "FAIR" ? "fair" : "above"}>
              {property.fair_tag === "FAIR" ? "✓ Fair price" : "▲ Above median"}
            </Pill>
            <div className="text-right leading-none">
              <div className="font-serif-brand text-xl font-bold text-gold">{property.match_score}</div>
              <div className="font-mono-brand text-[9px] tracking-[.14em] text-muted">MATCH</div>
            </div>
          </div>
        </div>

        <PropertyTabs property={property} city={city} />
        <PropertyEnquiryForm propertyId={property.id} propertyTitle={property.title} />
      </div>
    </div>
  );
}
