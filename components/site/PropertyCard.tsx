import Link from "next/link";
import { Pill } from "@/components/ui/Pill";
import { formatPrice } from "@/lib/format";
import type { PropertyWithImages } from "@/lib/data/public";

const TYPE_NAMES: Record<string, string> = {
  FLAT: "Flat / Apartment",
  PLOT: "Plot",
  VILLA: "Villa / House",
  SHOP: "Shop / Office",
};

export function PropertyCard({ property, city }: { property: PropertyWithImages; city: string }) {
  const images = [...property.property_images].sort((a, b) => a.sort_order - b.sort_order);
  const primary = images.find((i) => i.is_primary) ?? images[0];
  const furnishingLabel =
    property.furnishing === "FURNISHED"
      ? "Furnished"
      : property.furnishing === "SEMI_FURNISHED"
      ? "Semi-Furnished"
      : property.furnishing === "UNFURNISHED"
      ? "Unfurnished"
      : "";

  return (
    <Link
      href={`/property/${property.slug}`}
      className="block bg-card border border-line rounded-[14px] overflow-hidden shadow-[0_2px_10px_rgba(16,24,40,.04)] transition hover:-translate-y-1 hover:shadow-[0_14px_40px_rgba(16,24,40,.16)]"
    >
      <div className="relative h-[200px] bg-[#dcdcd4]">
        {primary ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={primary.public_url} alt={property.title} className="w-full h-full object-cover" />
        ) : null}
        {property.featured && (
          <div
            className="absolute top-3 left-0 bg-gold text-navy font-mono-brand text-[10.5px] font-bold tracking-[.14em] py-[6px] pl-[11px] pr-[13px]"
            style={{ clipPath: "polygon(0 0,100% 0,92% 50%,100% 100%,0 100%)" }}
          >
            ★ FEATURED
          </div>
        )}
        {property.verified && (
          <div className="absolute top-3 right-3 bg-[rgba(16,24,40,.78)] text-white font-mono-brand text-[10.5px] font-bold px-[11px] py-[5px] rounded-full backdrop-blur-sm">
            ✓ Verified
          </div>
        )}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[rgba(13,20,35,.85)] to-transparent text-[#E5E9F2] text-xs pt-[26px] px-[13px] pb-[9px]">
          {furnishingLabel ? `${furnishingLabel} · ` : ""}
          {property.purpose === "RENT" ? "For Rent" : "For Sale"} · {TYPE_NAMES[property.type]}
        </div>
      </div>
      <div className="px-[17px] pt-4 pb-[15px]">
        <div className="font-serif-brand text-[23px] font-bold">
          {formatPrice(property.price, property.purpose)
            .split("/")
            .map((part, i) =>
              i === 0 ? (
                part
              ) : (
                <small key={i} className="font-sans text-xs text-muted font-medium">
                  /{part}
                </small>
              )
            )}
        </div>
        <div className="my-2">
          <Pill variant={property.fair_tag === "FAIR" ? "fair" : "above"}>
            {property.fair_tag === "FAIR" ? "✓ Fair price" : "▲ Above median"}
          </Pill>
        </div>
        <h4 className="text-base font-semibold mb-[3px]">{property.title}</h4>
        <div className="text-muted text-[13px]">
          ◈ {property.locality}, {city}
        </div>
        <div className="flex items-center gap-3.5 border-t border-line mt-[13px] pt-[11px] text-[13px]">
          {property.type === "PLOT" ? (
            <>
              <span>
                ⛶ <b className="font-semibold">{property.sqft}</b> sqft
              </span>
              <span>🧭 {String(property.specs?.Facing ?? "—")}</span>
              <span>🛣 {String(property.specs?.["Road Width"] ?? "—")}</span>
            </>
          ) : (
            <>
              {property.beds > 0 && (
                <span>
                  🛏 <b className="font-semibold">{property.beds}</b> bed
                </span>
              )}
              {property.baths > 0 && <span>🛁 {property.baths}</span>}
              <span>
                ⛶ <b className="font-semibold">{property.sqft}</b> sqft
              </span>
            </>
          )}
          <div className="ml-auto text-right leading-none">
            <div className="font-serif-brand text-xl font-bold text-gold">{property.match_score}</div>
            <div className="font-mono-brand text-[9px] tracking-[.14em] text-muted">MATCH</div>
          </div>
        </div>
      </div>
    </Link>
  );
}
