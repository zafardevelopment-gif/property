"use client";

import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { updateSettingsAction, uploadSiteAssetAction } from "@/app/actions/admin-settings";
import type { SettingsData } from "@/lib/supabase/types";

export function HeroBannerSection({ settings }: { settings: SettingsData }) {
  const [heroEyebrow, setHeroEyebrow] = useState(settings.heroEyebrow);
  const [heroHeadline, setHeroHeadline] = useState(settings.heroHeadline);
  const [heroSubheadline, setHeroSubheadline] = useState(settings.heroSubheadline);
  const [heroImageUrl, setHeroImageUrl] = useState(settings.heroImageUrl);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleSave() {
    setSubmitting(true);
    const res = await updateSettingsAction({ heroEyebrow, heroHeadline, heroSubheadline });
    setSubmitting(false);
    if (res.ok) toast.success("Hero banner saved.");
    else toast.error(res.error ?? "Could not save");
  }

  async function handleFile(file: File) {
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    const res = await uploadSiteAssetAction("hero", formData);
    setUploading(false);
    if (res.ok && res.url) {
      setHeroImageUrl(res.url);
      toast.success("Hero image updated.");
    } else {
      toast.error(res.error ?? "Upload failed");
    }
  }

  return (
    <div className="bg-white border border-line rounded-[14px] p-6 max-w-[640px] mb-5">
      <h3 className="font-serif-brand text-xl mb-1">Hero banner</h3>
      <p className="text-muted text-sm mb-3.5">
        Use *word* for gold italic emphasis and {"{city}"} as a placeholder for the business city.
      </p>

      <label className="text-[12.5px] font-semibold block mb-1">Hero image</label>
      <div
        onClick={() => fileRef.current?.click()}
        className="border-2 border-dashed border-line rounded-[12px] h-[140px] mb-3.5 cursor-pointer overflow-hidden relative bg-bg flex items-center justify-center"
      >
        {heroImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={heroImageUrl} alt="" className="w-full h-full object-cover" />
        ) : (
          <span className="text-muted text-sm">Click to upload hero image</span>
        )}
        {uploading && <span className="absolute inset-0 bg-black/40 text-white text-sm flex items-center justify-center">Uploading…</span>}
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.[0]) void handleFile(e.target.files[0]);
          e.target.value = "";
        }}
      />

      <label className="text-[12.5px] font-semibold block mb-1">Eyebrow</label>
      <input value={heroEyebrow} onChange={(e) => setHeroEyebrow(e.target.value)} className="border border-line rounded-[9px] px-3 py-2.5 w-full mb-3.5" />
      <label className="text-[12.5px] font-semibold block mb-1">Headline</label>
      <input value={heroHeadline} onChange={(e) => setHeroHeadline(e.target.value)} className="border border-line rounded-[9px] px-3 py-2.5 w-full mb-3.5" />
      <label className="text-[12.5px] font-semibold block mb-1">Subheadline</label>
      <textarea rows={2} value={heroSubheadline} onChange={(e) => setHeroSubheadline(e.target.value)} className="border border-line rounded-[9px] px-3 py-2.5 w-full mb-3.5" />

      <button onClick={handleSave} disabled={submitting} className="bg-navy text-white font-semibold rounded-[10px] px-[18px] py-[11px] text-sm">
        Save hero banner
      </button>
    </div>
  );
}
