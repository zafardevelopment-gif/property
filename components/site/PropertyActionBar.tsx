"use client";

import toast from "react-hot-toast";
import { formatPrice } from "@/lib/format";
import type { PropertyWithImages } from "@/lib/data/public";

export function PropertyActionBar({
  property,
  whatsapp,
}: {
  property: PropertyWithImages;
  whatsapp: string;
}) {
  const waMessage = `Hi, I am interested in "${property.title}" (${property.locality}). Please share details.`;

  function handleShare() {
    const text = `${property.title} · ${formatPrice(property.price, property.purpose)} · ${window.location.href}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    toast.success("Listing details copied — paste anywhere.");
  }

  return (
    <div className="flex items-center gap-2.5 px-4 sm:px-6 py-[15px] border-b border-line flex-wrap">
      <a
        className="inline-flex items-center gap-2 font-semibold rounded-[10px] px-[18px] py-[11px] text-sm bg-[#25D366] text-white"
        target="_blank"
        rel="noreferrer"
        href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(waMessage)}`}
      >
        ● WhatsApp
      </a>
      <a
        href="#enquiry"
        className="inline-flex items-center gap-2 font-semibold rounded-[10px] px-[18px] py-[11px] text-sm bg-gold text-navy"
      >
        📅 Book Site Visit
      </a>
      <button
        onClick={handleShare}
        className="inline-flex items-center gap-2 font-semibold rounded-[10px] px-[18px] py-[11px] text-sm bg-white border border-line text-ink"
      >
        ↗ Share
      </button>
      <button
        onClick={() => toast.success("Saved to your shortlist.")}
        className="inline-flex items-center gap-2 font-semibold rounded-[10px] px-[18px] py-[11px] text-sm bg-white border border-line text-ink"
      >
        ♡ Save
      </button>
    </div>
  );
}
