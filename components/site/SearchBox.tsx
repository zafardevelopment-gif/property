"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function SearchBox() {
  const router = useRouter();
  const [tab, setTab] = useState<"SALE" | "RENT" | "PLOT">("SALE");
  const [q, setQ] = useState("");
  const [type, setType] = useState("ALL");
  const [budget, setBudget] = useState("0");

  function handleTab(next: "SALE" | "RENT" | "PLOT") {
    setTab(next);
    if (next === "PLOT") setType("PLOT");
  }

  function handleSearch() {
    const params = new URLSearchParams();
    if (tab === "PLOT") {
      params.set("type", "PLOT");
    } else {
      params.set("purpose", tab);
      if (type !== "ALL") params.set("type", type);
    }
    void q;
    void budget;
    router.push(`/?${params.toString()}#listings`);
  }

  return (
    <div className="bg-white rounded-2xl p-4 max-w-[900px] mx-auto shadow-[0_14px_40px_rgba(16,24,40,.16)] text-ink">
      <div className="flex gap-2 mb-[13px] flex-wrap">
        {(["SALE", "RENT", "PLOT"] as const).map((t) => (
          <button
            key={t}
            onClick={() => handleTab(t)}
            className={`px-[15px] py-2 rounded-full border text-[13px] font-medium transition ${
              tab === t ? "bg-navy text-white border-navy" : "bg-white border-line hover:border-navy"
            }`}
          >
            {t === "SALE" ? "Buy" : t === "RENT" ? "Rent" : "Plots"}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-[1.4fr_1fr_1fr_auto] gap-2.5">
        <input
          placeholder="Search locality, project or keyword…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="border border-line rounded-[9px] px-3 py-2.5"
        />
        <select value={type} onChange={(e) => setType(e.target.value)} className="border border-line rounded-[9px] px-3 py-2.5">
          <option value="ALL">All Types</option>
          <option value="FLAT">Flat / Apartment</option>
          <option value="PLOT">Plot</option>
          <option value="VILLA">Villa / House</option>
          <option value="SHOP">Shop / Office</option>
        </select>
        <select value={budget} onChange={(e) => setBudget(e.target.value)} className="border border-line rounded-[9px] px-3 py-2.5">
          <option value="0">Any Budget</option>
          <option value="3000000">Under ₹30 L</option>
          <option value="6000000">Under ₹60 L</option>
          <option value="10000000">Under ₹1 Cr</option>
          <option value="25000000">Under ₹2.5 Cr</option>
        </select>
        <button onClick={handleSearch} className="bg-navy text-white font-semibold rounded-[10px] px-[18px] py-[11px] text-sm">
          🔍 Search
        </button>
      </div>
    </div>
  );
}
