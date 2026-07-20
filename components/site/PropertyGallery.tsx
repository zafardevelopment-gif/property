"use client";

import { useState } from "react";
import type { PropertyImage } from "@/lib/supabase/types";

export function PropertyGallery({ images, title }: { images: PropertyImage[]; title: string }) {
  const sorted = [...images].sort((a, b) => a.sort_order - b.sort_order);
  const [active, setActive] = useState(sorted[0]?.public_url ?? "");

  if (sorted.length === 0) {
    return <div className="w-full h-full bg-[#1c2333]" />;
  }

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={active} alt={title} className="w-full h-full object-cover" />
      {sorted.length > 1 && (
        <div className="absolute top-4 right-[66px] flex gap-[7px] z-[3]">
          {sorted.map((img) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={img.id}
              src={img.public_url}
              onClick={() => setActive(img.public_url)}
              className={`w-[46px] h-9 object-cover rounded-[7px] border-2 cursor-pointer ${
                active === img.public_url ? "border-gold" : "border-white/65"
              }`}
              alt=""
            />
          ))}
        </div>
      )}
    </>
  );
}
