"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { updateSettingsAction } from "@/app/actions/admin-settings";
import type { SettingsData } from "@/lib/supabase/types";

export function BusinessProfileSection({ settings }: { settings: SettingsData }) {
  const [brandName, setBrandName] = useState(settings.brandName);
  const [tagline, setTagline] = useState(settings.tagline);
  const [phone, setPhone] = useState(settings.phone);
  const [whatsapp, setWhatsapp] = useState(settings.whatsapp);
  const [email, setEmail] = useState(settings.email);
  const [address, setAddress] = useState(settings.address);
  const [city, setCity] = useState(settings.city);
  const [reraNumber, setReraNumber] = useState(settings.reraNumber);
  const [submitting, setSubmitting] = useState(false);

  async function handleSave() {
    setSubmitting(true);
    const res = await updateSettingsAction({
      brandName,
      tagline,
      phone,
      whatsapp: whatsapp.replace(/\D/g, ""),
      email,
      address,
      city,
      reraNumber,
    });
    setSubmitting(false);
    if (res.ok) toast.success("Settings saved — website updated.");
    else toast.error(res.error ?? "Could not save");
  }

  return (
    <div className="bg-white border border-line rounded-[14px] p-6 max-w-[640px] mb-5">
      <h3 className="font-serif-brand text-xl mb-1">Business profile</h3>
      <p className="text-muted text-sm mb-3.5">
        Powers the website header, footer, hero and WhatsApp buttons.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <Field label="Business name" value={brandName} onChange={setBrandName} />
        <Field label="Tagline" value={tagline} onChange={setTagline} />
        <Field label="City" value={city} onChange={setCity} />
        <Field label="Phone (display)" value={phone} onChange={setPhone} />
        <Field label="WhatsApp number (with country code)" value={whatsapp} onChange={setWhatsapp} />
        <Field label="Email" value={email} onChange={setEmail} />
        <Field label="RERA number" value={reraNumber} onChange={setReraNumber} />
        <div className="sm:col-span-2">
          <Field label="Office address" value={address} onChange={setAddress} />
        </div>
      </div>
      <button
        onClick={handleSave}
        disabled={submitting}
        className="bg-navy text-white font-semibold rounded-[10px] px-[18px] py-[11px] text-sm mt-4"
      >
        Save settings
      </button>
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="text-[12.5px] font-semibold block mb-1">{label}</label>
      <input value={value} onChange={(e) => onChange(e.target.value)} className="border border-line rounded-[9px] px-3 py-2.5 w-full" />
    </div>
  );
}
