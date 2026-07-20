"use client";

import { useMemo, useState } from "react";
import { useSearchParams, type ReadonlyURLSearchParams } from "next/navigation";
import { PropertyCard } from "@/components/site/PropertyCard";
import type { PropertyWithImages } from "@/lib/data/public";
import type { PropertyPurpose, PropertyType } from "@/lib/supabase/types";
import { createSearchAlertAction } from "@/app/actions/leads";
import toast from "react-hot-toast";

type PurposeFilter = "ALL" | PropertyPurpose;
type TypeFilter = "ALL" | PropertyType;

interface Filters {
  purpose: PurposeFilter;
  type: TypeFilter;
  budget: number; // 0 = any
  beds: number; // 0 = any, 3 = 3+
  furn: "ALL" | "FURNISHED" | "SEMI_FURNISHED" | "UNFURNISHED";
  q: string;
}

const DEFAULT_FILTERS: Filters = {
  purpose: "ALL",
  type: "ALL",
  budget: 0,
  beds: 0,
  furn: "ALL",
  q: "",
};

const TYPE_OPTIONS: { value: TypeFilter; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "FLAT", label: "Flat" },
  { value: "PLOT", label: "Plot" },
  { value: "VILLA", label: "Villa" },
  { value: "SHOP", label: "Shop/Office" },
];

function chip(active: boolean) {
  return `px-[15px] py-2 rounded-full border text-[13px] font-medium transition ${
    active ? "bg-navy text-white border-navy" : "bg-white border-line hover:border-navy"
  }`;
}

function filtersFromSearchParams(searchParams: ReadonlyURLSearchParams): Filters {
  const purpose = searchParams.get("purpose");
  const type = searchParams.get("type");
  return {
    ...DEFAULT_FILTERS,
    purpose: purpose === "SALE" || purpose === "RENT" ? purpose : DEFAULT_FILTERS.purpose,
    type: type === "PLOT" || type === "FLAT" || type === "VILLA" || type === "SHOP" ? type : DEFAULT_FILTERS.type,
  };
}

export function ListingsSection({ properties, city }: { properties: PropertyWithImages[]; city: string }) {
  const searchParams = useSearchParams();
  const [filters, setFilters] = useState<Filters>(() => filtersFromSearchParams(searchParams));
  const [sort, setSort] = useState<"match" | "plow" | "phigh" | "new">("match");
  const [alertEmail, setAlertEmail] = useState("");

  const filtered = useMemo(() => {
    return properties
      .filter((p) => filters.purpose === "ALL" || p.purpose === filters.purpose)
      .filter((p) => filters.type === "ALL" || p.type === filters.type)
      .filter((p) => !filters.budget || p.purpose === "RENT" || p.price <= filters.budget)
      .filter((p) => filters.beds === 0 || (filters.beds === 3 ? p.beds >= 3 : p.beds === filters.beds))
      .filter((p) => filters.furn === "ALL" || p.furnishing === filters.furn)
      .filter(
        (p) =>
          !filters.q ||
          `${p.title} ${p.locality} ${p.description ?? ""}`.toLowerCase().includes(filters.q)
      );
  }, [properties, filters]);

  const sorted = useMemo(() => {
    const list = [...filtered];
    list.sort((a, b) => {
      if (sort === "plow") return a.price - b.price;
      if (sort === "phigh") return b.price - a.price;
      if (sort === "new") return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      return b.match_score - a.match_score;
    });
    return list;
  }, [filtered, sort]);

  async function handleAlertSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!alertEmail.trim()) return;
    const res = await createSearchAlertAction(alertEmail.trim(), filters as unknown as Record<string, unknown>);
    if (res.ok) {
      toast.success("Alert set! We'll email you new matches.");
      setAlertEmail("");
    } else {
      toast.error(res.error ?? "Could not set alert");
    }
  }

  function clearFilters() {
    setFilters(DEFAULT_FILTERS);
    setSort("match");
  }

  const budgetLabel = filters.budget
    ? filters.budget >= 1e7
      ? `≤ ₹${(filters.budget / 1e7).toFixed(1)} Cr`
      : `≤ ₹${Math.round(filters.budget / 1e5)} L`
    : "Any";

  return (
    <div className="wrap max-w-[1240px] mx-auto px-[22px]" id="listings">
      {/* alert banner */}
      <div className="bg-gradient-to-r from-navy to-navy-2 border-t-[3px] border-gold rounded-[14px] text-white p-[22px] flex items-center gap-5 flex-wrap my-[26px]">
        <div className="w-[52px] h-[52px] rounded-full bg-[rgba(217,164,65,.15)] flex items-center justify-center text-[22px]">
          🔔
        </div>
        <div>
          <h3 className="font-serif-brand text-[19px] text-gold">Get alerts for this search</h3>
          <p className="text-[#C6CCD8] text-[13.5px]">
            New properties matching your filters, sent the moment they&apos;re listed.
          </p>
        </div>
        <form onSubmit={handleAlertSubmit} className="ml-auto flex gap-[9px] flex-wrap w-full sm:w-auto">
          <input
            type="email"
            required
            placeholder="your@email.com"
            value={alertEmail}
            onChange={(e) => setAlertEmail(e.target.value)}
            className="w-full sm:w-[230px] bg-white/[.08] border border-white/15 text-white rounded-[9px] px-3 py-2.5 placeholder:text-[#8A93A6]"
          />
          <button type="submit" className="bg-gold text-navy font-semibold rounded-[10px] px-[18px] py-[11px] text-sm">
            Notify me
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[290px_1fr] gap-[26px] items-start pb-[50px]">
        <aside className="bg-white border border-line rounded-[14px] p-[22px] lg:sticky lg:top-[86px]">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-serif-brand text-xl">Filters</h3>
            <button className="eyebrow cursor-pointer" onClick={clearFilters}>
              Clear all
            </button>
          </div>

          <div className="py-1.5">
            <span className="eyebrow eyebrow-grey block mb-2.5">Purpose</span>
            <div className="flex flex-wrap gap-1.5">
              {(["ALL", "SALE", "RENT"] as PurposeFilter[]).map((v) => (
                <button
                  key={v}
                  className={chip(filters.purpose === v)}
                  onClick={() => setFilters((f) => ({ ...f, purpose: v }))}
                >
                  {v === "ALL" ? "All" : v === "SALE" ? "Buy" : "Rent"}
                </button>
              ))}
            </div>
          </div>

          <div className="py-[15px] border-t border-line">
            <span className="eyebrow eyebrow-grey block mb-2.5">Property Type</span>
            <div className="flex flex-wrap gap-1.5">
              {TYPE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  className={chip(filters.type === opt.value)}
                  onClick={() => setFilters((f) => ({ ...f, type: opt.value }))}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="py-[15px] border-t border-line">
            <span className="eyebrow eyebrow-grey block mb-2.5">Budget · Max (Buy)</span>
            <input
              type="range"
              min={1500000}
              max={30000000}
              step={500000}
              value={filters.budget || 30000000}
              onChange={(e) => {
                const v = +e.target.value;
                setFilters((f) => ({ ...f, budget: v >= 30000000 ? 0 : v }));
              }}
              className="w-full"
            />
            <div className="flex justify-between font-mono-brand text-[11px] text-muted">
              <span>₹15 L</span>
              <b className="text-ink">{budgetLabel}</b>
              <span>₹3 Cr</span>
            </div>
          </div>

          <div className="py-[15px] border-t border-line">
            <span className="eyebrow eyebrow-grey block mb-2.5">Bedrooms</span>
            <div className="flex flex-wrap gap-1.5">
              {[0, 1, 2, 3].map((v) => (
                <button key={v} className={chip(filters.beds === v)} onClick={() => setFilters((f) => ({ ...f, beds: v }))}>
                  {v === 0 ? "Any" : v === 3 ? "3+" : v}
                </button>
              ))}
            </div>
          </div>

          <div className="py-[15px] border-t border-line">
            <span className="eyebrow eyebrow-grey block mb-2.5">Furnishing</span>
            <div className="flex flex-wrap gap-1.5">
              {(["ALL", "FURNISHED", "UNFURNISHED"] as Filters["furn"][]).map((v) => (
                <button key={v} className={chip(filters.furn === v)} onClick={() => setFilters((f) => ({ ...f, furn: v }))}>
                  {v === "ALL" ? "Any" : v === "FURNISHED" ? "Furnished" : "Unfurnished"}
                </button>
              ))}
            </div>
          </div>
        </aside>

        <div>
          <div className="flex items-center gap-3 mb-4 flex-wrap">
            <div className="text-[17px]">
              <b className="font-serif-brand text-[21px]">{sorted.length}</b> verified properties in{" "}
              <span>{city}</span>
            </div>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as typeof sort)}
              className="ml-auto w-auto border border-line rounded-[9px] px-3 py-2 text-sm"
            >
              <option value="match">Best match</option>
              <option value="plow">Price: low to high</option>
              <option value="phigh">Price: high to low</option>
              <option value="new">Newest first</option>
            </select>
          </div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-[22px]">
            {sorted.map((p) => (
              <PropertyCard key={p.id} property={p} city={city} />
            ))}
          </div>
          {sorted.length === 0 && (
            <p className="text-muted py-[30px]">
              No properties match these filters.{" "}
              <button className="underline" onClick={clearFilters}>
                Clear all
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
