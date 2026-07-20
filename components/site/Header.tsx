"use client";

import Link from "next/link";
import { useState } from "react";
import type { SettingsData } from "@/lib/supabase/types";

export function Header({ settings }: { settings: SettingsData }) {
  const [open, setOpen] = useState(false);
  const phoneHref = "tel:" + settings.phone.replace(/\s/g, "");

  return (
    <header className="bg-navy text-white py-[15px] sticky top-0 z-[60]">
      <div className="wrap max-w-[1240px] mx-auto px-[22px] flex items-center gap-[26px] relative">
        <Link href="/" className="leading-none">
          <div className="font-serif-brand text-[25px] font-bold text-white">
            {settings.brandName}
            <span className="text-gold">.</span>
          </div>
          <div className="eyebrow text-[9.5px] mt-[3px]">{settings.tagline}</div>
        </Link>
        <nav className={`gap-[22px] ml-2 ${open ? "flex flex-col absolute top-full left-0 right-0 bg-navy py-4 px-[22px] border-t border-white/10" : "hidden md:flex"}`}>
          <Link href="/" className="text-[#C6CCD8] font-medium text-sm hover:text-gold">
            Home
          </Link>
          <Link href="/?purpose=SALE#listings" className="text-[#C6CCD8] font-medium text-sm hover:text-gold">
            Buy
          </Link>
          <Link href="/?purpose=RENT#listings" className="text-[#C6CCD8] font-medium text-sm hover:text-gold">
            Rent
          </Link>
          <Link href="/?type=PLOT#listings" className="text-[#C6CCD8] font-medium text-sm hover:text-gold">
            Plots
          </Link>
          <a href="#why" className="text-[#C6CCD8] font-medium text-sm hover:text-gold">
            About
          </a>
          <a href="#contact" className="text-[#C6CCD8] font-medium text-sm hover:text-gold">
            Contact
          </a>
          <Link href="/admin/login" className="text-[#C6CCD8] font-medium text-sm hover:text-gold sm:hidden">
            Admin Login
          </Link>
        </nav>
        <div className="ml-auto flex items-center gap-3.5">
          <a href={phoneHref} className="hidden sm:inline text-white font-semibold text-sm">
            📞 {settings.phone}
          </a>
          <Link
            href="/admin/login"
            className="hidden sm:inline text-[#C6CCD8] font-medium text-sm hover:text-gold"
          >
            Admin Login
          </Link>
          <a
            href="#contact"
            className="inline-flex items-center gap-2 font-semibold rounded-[10px] px-[18px] py-[11px] text-sm bg-gold text-navy hover:bg-gold-dark whitespace-nowrap"
          >
            Post Your Requirement
          </a>
          <button
            className="md:hidden text-white text-[22px]"
            onClick={() => setOpen((o) => !o)}
            aria-label="Toggle navigation"
          >
            ☰
          </button>
        </div>
      </div>
    </header>
  );
}
