"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { createLeadAction } from "@/app/actions/leads";

export function ListWithUsForm({ city }: { city: string }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [type, setType] = useState("");
  const [locality, setLocality] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !/^[6-9]\d{9}$/.test(phone.trim())) {
      toast.error("Please enter your name and a valid 10-digit phone number.");
      return;
    }
    setSubmitting(true);
    const res = await createLeadAction({
      name: name.trim(),
      phone: phone.trim(),
      source: "LIST_WITH_US",
      message: `Wants to list: ${type || "property"} in ${locality || city}`,
    });
    setSubmitting(false);
    if (res.ok) {
      toast.success(`Thanks ${name.trim().split(" ")[0]}! Our team will call you shortly for a free valuation.`);
      setName("");
      setPhone("");
      setType("");
      setLocality("");
    } else {
      toast.error(res.error ?? "Something went wrong");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-2.5 bg-white/5 p-5 rounded-[14px] border border-white/10">
      <input
        placeholder="Your name"
        required
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="bg-white/[.07] border border-white/15 text-white rounded-[9px] px-3 py-2.5 placeholder:text-[#8A93A6]"
      />
      <input
        placeholder="Phone number (10 digits)"
        required
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        className="bg-white/[.07] border border-white/15 text-white rounded-[9px] px-3 py-2.5 placeholder:text-[#8A93A6]"
      />
      <select
        value={type}
        onChange={(e) => setType(e.target.value)}
        className="bg-white/[.07] border border-white/15 text-white rounded-[9px] px-3 py-2.5"
      >
        <option value="" className="text-ink">
          Property type…
        </option>
        <option className="text-ink">Flat</option>
        <option className="text-ink">Plot</option>
        <option className="text-ink">Villa / House</option>
        <option className="text-ink">Shop / Office</option>
      </select>
      <input
        placeholder="Locality (e.g. Gomti Nagar)"
        value={locality}
        onChange={(e) => setLocality(e.target.value)}
        className="bg-white/[.07] border border-white/15 text-white rounded-[9px] px-3 py-2.5 placeholder:text-[#8A93A6]"
      />
      <button
        type="submit"
        disabled={submitting}
        className="bg-gold text-navy font-semibold rounded-[10px] px-[18px] py-[11px] text-sm justify-center flex"
      >
        Get a Free Valuation →
      </button>
    </form>
  );
}
