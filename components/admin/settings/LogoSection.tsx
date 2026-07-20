"use client";

import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { uploadSiteAssetAction } from "@/app/actions/admin-settings";

export function LogoSection({ logoUrl }: { logoUrl: string | null }) {
  const [url, setUrl] = useState(logoUrl);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    const res = await uploadSiteAssetAction("logo", formData);
    setUploading(false);
    if (res.ok && res.url) {
      setUrl(res.url);
      toast.success("Logo updated.");
    } else {
      toast.error(res.error ?? "Upload failed");
    }
  }

  return (
    <div className="bg-white border border-line rounded-[14px] p-6 max-w-[640px] mb-5">
      <h3 className="font-serif-brand text-xl mb-3.5">Logo</h3>
      <div
        onClick={() => fileRef.current?.click()}
        className="border-2 border-dashed border-line rounded-[12px] h-[100px] w-[160px] cursor-pointer overflow-hidden relative bg-bg flex items-center justify-center"
      >
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="Logo" className="max-w-full max-h-full object-contain" />
        ) : (
          <span className="text-muted text-xs text-center px-2">Click to upload logo</span>
        )}
        {uploading && <span className="absolute inset-0 bg-black/40 text-white text-xs flex items-center justify-center">Uploading…</span>}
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
    </div>
  );
}
