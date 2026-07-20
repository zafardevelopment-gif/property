"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { calculateEmi } from "@/lib/emi";
import { formatINR } from "@/lib/format";
import { buildPriceTrend, hashSeed } from "@/lib/priceTrend";
import { PriceTrendChart } from "@/components/site/PriceTrendChart";
import { createLeadAction } from "@/app/actions/leads";
import type { PropertyWithImages } from "@/lib/data/public";

const TYPE_NAMES: Record<string, string> = {
  FLAT: "flat / apartment",
  PLOT: "plot",
  VILLA: "villa / house",
  SHOP: "shop / office",
};

const TABS = [
  { key: "overview", label: "Overview" },
  { key: "features", label: "Features" },
  { key: "location", label: "Location" },
  { key: "trends", label: "Price Trends" },
  { key: "avail", label: "Availability" },
  { key: "emi", label: "EMI · Afford it?" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

function isoIn(n: number) {
  const d = new Date(Date.now() + n * 864e5);
  return d.toISOString().slice(0, 10);
}

export function PropertyTabs({ property, city }: { property: PropertyWithImages; city: string }) {
  const [tab, setTab] = useState<TabKey>("overview");

  return (
    <div>
      <div className="flex gap-1 px-4 sm:px-6 pt-2.5 border-b border-line overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-3.5 py-2.5 font-semibold text-[13.5px] whitespace-nowrap rounded-t-[9px] border ${
              tab === t.key ? "text-ink border-line border-b-white bg-white -mb-px" : "text-muted border-transparent"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="p-4 sm:p-6">
        {tab === "overview" && <OverviewTab property={property} />}
        {tab === "features" && <FeaturesTab property={property} />}
        {tab === "location" && <LocationTab property={property} city={city} />}
        {tab === "trends" && <TrendsTab property={property} />}
        {tab === "avail" && <AvailabilityTab property={property} />}
        {tab === "emi" && <EmiTab property={property} />}
      </div>
    </div>
  );
}

function OverviewTab({ property: p }: { property: PropertyWithImages }) {
  const furnLabel =
    p.furnishing === "FURNISHED" ? "Furnished" : p.furnishing === "SEMI_FURNISHED" ? "Semi-Furnished" : p.furnishing === "UNFURNISHED" ? "Unfurnished" : null;
  return (
    <div>
      <h3 className="font-serif-brand text-[22px] mb-1.5">About this {TYPE_NAMES[p.type]}</h3>
      <p className="text-[#3a4150]">{p.description}</p>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-3 mt-4">
        {p.type !== "PLOT" && p.beds > 0 && (
          <Spec label="Configuration" value={`${p.beds} BHK · ${p.baths} Bath`} />
        )}
        <Spec label={p.type === "PLOT" ? "Plot Area" : "Carpet Area"} value={`${p.sqft} sqft`} />
        {furnLabel && <Spec label="Furnishing" value={furnLabel} />}
        {Object.entries(p.specs ?? {}).map(([k, v]) => (
          <Spec key={k} label={k} value={String(v)} />
        ))}
      </div>
    </div>
  );
}

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-bg border border-line rounded-[10px] px-3.5 py-[11px]">
      <div className="font-mono-brand text-[10px] tracking-[.12em] uppercase text-muted">{label}</div>
      <div className="font-semibold mt-[3px] text-sm">{value}</div>
    </div>
  );
}

function FeaturesTab({ property: p }: { property: PropertyWithImages }) {
  return (
    <div>
      <h3 className="font-serif-brand text-[22px] mb-1.5">Features &amp; amenities</h3>
      <div className="text-muted text-[13.5px] mb-[18px]">Everything included with this property.</div>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-2.5">
        {(p.amenities ?? []).map((a) => (
          <div key={a} className="bg-green-bg text-green rounded-[9px] px-3.5 py-2.5 text-[13.5px] font-medium">
            ✓ {a}
          </div>
        ))}
        {(p.amenities ?? []).length === 0 && <p className="text-muted text-sm">No amenities listed.</p>}
      </div>
    </div>
  );
}

function LocationTab({ property: p, city }: { property: PropertyWithImages; city: string }) {
  const landmarks: [string, string][] = [
    ["🚇 Nearest Metro", "1.2 km"],
    ["🏫 Schools (DPS, CMS)", "0.8 km"],
    ["🏥 Hospital (Medanta)", "2.5 km"],
    ["🛒 Mall / Market", "1.0 km"],
    ["✈️ Airport", "14 km"],
  ];
  return (
    <div>
      <h3 className="font-serif-brand text-[22px] mb-1.5">Location · {p.locality}</h3>
      <div className="text-muted text-[13.5px] mb-4">
        {p.locality}, {city} — distances are approximate.
      </div>
      <div className="rounded-xl h-[170px] flex items-center justify-center text-white font-semibold mb-4 bg-navy/80">
        📍 Map preview — enable Google Maps in production
      </div>
      {landmarks.map(([a, b]) => (
        <div key={a} className="flex gap-2.5 py-2.5 border-b border-dashed border-line text-sm">
          <span>{a}</span>
          <span className="ml-auto text-muted">{b}</span>
        </div>
      ))}
    </div>
  );
}

function TrendsTab({ property: p }: { property: PropertyWithImages }) {
  const trend = buildPriceTrend(p.price, p.purpose, hashSeed(p.id));
  return (
    <div>
      <h3 className="font-serif-brand text-[22px] mb-1.5">
        {p.purpose === "RENT" ? "Rental price trend" : "Price trend"} · {p.locality} ·{" "}
        {p.type === "PLOT" ? "Plots" : p.beds ? `${p.beds}-bed` : p.type}
      </h3>
      <div className="text-muted text-[13.5px] mb-4">
        Median asking {p.purpose === "RENT" ? "rent" : "price"} over the past 12 months, with this listing marked.
      </div>
      <div className="border border-line rounded-[14px] p-[18px] bg-white">
        <PriceTrendChart trend={trend} purpose={p.purpose} />
      </div>
    </div>
  );
}

function AvailabilityTab({ property: p }: { property: PropertyWithImages }) {
  const [date, setDate] = useState(isoIn(2));
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function bookVisit() {
    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      toast.error("Please enter a valid 10-digit phone to confirm the visit.");
      return;
    }
    setSubmitting(true);
    const res = await createLeadAction({
      name: "Visit request",
      phone: phone.trim(),
      message: `Site visit requested for ${date}`,
      source: "SITE_VISIT",
      propertyId: p.id,
      visitDate: date,
    });
    setSubmitting(false);
    if (res.ok) {
      toast.success(`Visit booked for ${date}! We'll call to confirm.`);
      setPhone("");
    } else {
      toast.error(res.error ?? "Something went wrong");
    }
  }

  return (
    <div>
      <h3 className="font-serif-brand text-[22px] mb-3.5">Availability</h3>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-3 mb-5">
        <Spec label="Status" value="● Available" />
        <Spec label={p.purpose === "RENT" ? "Available from" : "Possession"} value={String(p.specs?.Available ?? "Immediate")} />
        <Spec label="Site visits" value="All days · 10 AM – 6 PM" />
      </div>
      <h3 className="text-lg mb-1">Book a site visit</h3>
      <div className="text-muted text-[13.5px] mb-3">Pick a date — our executive will confirm on call.</div>
      <div className="flex gap-2.5 flex-wrap max-w-[520px]">
        <input
          type="date"
          min={isoIn(1)}
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="flex-1 border border-line rounded-[9px] px-3 py-2.5"
        />
        <input
          placeholder="Your phone (10 digits)"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="flex-1 border border-line rounded-[9px] px-3 py-2.5"
        />
        <button
          disabled={submitting}
          onClick={bookVisit}
          className="bg-gold text-navy font-semibold rounded-[10px] px-[18px] py-[11px] text-sm"
        >
          Confirm Visit →
        </button>
      </div>
    </div>
  );
}

function EmiTab({ property: p }: { property: PropertyWithImages }) {
  const defaultAmt = Math.round(p.purpose === "RENT" ? 500000 : p.price * 0.8);
  const [amt, setAmt] = useState(defaultAmt);
  const [rate, setRate] = useState(8.5);
  const [years, setYears] = useState(20);

  const result = calculateEmi(amt, rate, years);

  return (
    <div>
      <h3 className="font-serif-brand text-[22px] mb-1.5">EMI calculator · Can you afford it?</h3>
      <div className="text-muted text-[13.5px] mb-[18px]">
        Assumes 20% down payment. Adjust to match your bank offer.
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-[22px]">
        <div>
          <label className="text-[13px] font-semibold block my-3">Loan amount (₹)</label>
          <input type="number" value={amt} onChange={(e) => setAmt(+e.target.value)} className="border border-line rounded-[9px] px-3 py-2.5 w-full" />
          <label className="text-[13px] font-semibold block my-3">Interest rate (% p.a.)</label>
          <input
            type="number"
            step="0.1"
            value={rate}
            onChange={(e) => setRate(+e.target.value)}
            className="border border-line rounded-[9px] px-3 py-2.5 w-full"
          />
          <label className="text-[13px] font-semibold block my-3">Tenure (years)</label>
          <input type="number" value={years} onChange={(e) => setYears(+e.target.value)} className="border border-line rounded-[9px] px-3 py-2.5 w-full" />
        </div>
        <div className="bg-navy rounded-[14px] text-white p-6 text-center flex flex-col justify-center">
          <div className="eyebrow">Monthly EMI</div>
          <div className="font-serif-brand text-[34px] font-bold text-gold my-1.5">
            {result.emi ? formatINR(result.emi) : "—"}
          </div>
          <div className="flex justify-between text-[13px] text-[#C6CCD8] border-t border-white/10 pt-2.5 mt-3">
            <span>Total interest</span>
            <b>{result.totalInterest ? formatINR(result.totalInterest) : "—"}</b>
          </div>
          <div className="flex justify-between text-[13px] text-[#C6CCD8] border-t border-white/10 pt-2.5 mt-3">
            <span>Total payable</span>
            <b>{result.totalPayable ? formatINR(result.totalPayable) : "—"}</b>
          </div>
        </div>
      </div>
    </div>
  );
}
