import Link from "next/link";
import type { SettingsData } from "@/lib/supabase/types";

export function Footer({ settings }: { settings: SettingsData }) {
  return (
    <footer className="bg-navy text-[#C6CCD8] pt-[52px] pb-6 mt-5">
      <div className="wrap max-w-[1240px] mx-auto px-[22px]">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-[30px] pb-[34px] border-b border-white/10">
          <div>
            <div className="font-serif-brand text-white text-xl">
              {settings.brandName}
              <span className="text-gold">.</span>
            </div>
            <div className="eyebrow mt-1">{settings.tagline}</div>
            <p className="text-[13px] text-[#8A93A6] mt-[14px]">{settings.footerAbout}</p>
          </div>
          <div>
            <h5 className="text-white text-sm mb-[14px]">Explore</h5>
            <Link href="/?purpose=SALE#listings" className="block text-[#8A93A6] text-[13.5px] mb-[9px] hover:text-gold">
              Buy Property
            </Link>
            <Link href="/?purpose=RENT#listings" className="block text-[#8A93A6] text-[13.5px] mb-[9px] hover:text-gold">
              Rent Property
            </Link>
            <Link href="/?type=PLOT#listings" className="block text-[#8A93A6] text-[13.5px] mb-[9px] hover:text-gold">
              Plots
            </Link>
            <Link href="/?type=SHOP#listings" className="block text-[#8A93A6] text-[13.5px] mb-[9px] hover:text-gold">
              Commercial
            </Link>
          </div>
          <div>
            <h5 className="text-white text-sm mb-[14px]">Company</h5>
            <a href="#why" className="block text-[#8A93A6] text-[13.5px] mb-[9px] hover:text-gold">
              About Us
            </a>
            <a href="#contact" className="block text-[#8A93A6] text-[13.5px] mb-[9px] hover:text-gold">
              List Your Property
            </a>
          </div>
          <div>
            <h5 className="text-white text-sm mb-[14px]">Contact</h5>
            <a href={"tel:" + settings.phone.replace(/\s/g, "")} className="block text-[#8A93A6] text-[13.5px] mb-[9px] hover:text-gold">
              {settings.phone}
            </a>
            <a href={"mailto:" + settings.email} className="block text-[#8A93A6] text-[13.5px] mb-[9px] hover:text-gold">
              {settings.email}
            </a>
            <span className="block text-[#8A93A6] text-[13.5px] mb-[9px]">{settings.address}</span>
          </div>
        </div>
        <div className="text-xs pt-5 text-[#5d6575] flex flex-wrap justify-between gap-2">
          <span>
            © {new Date().getFullYear()} {settings.brandName} {settings.tagline}. All rights reserved.
            {settings.reraNumber ? ` RERA Reg: ${settings.reraNumber}` : ""}
          </span>
          <span>{settings.footerDisclaimer}</span>
        </div>
      </div>
    </footer>
  );
}
