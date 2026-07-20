import type { ReactNode } from "react";
import { getSettings } from "@/lib/data/public";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { WhatsAppFloat } from "@/components/site/WhatsAppFloat";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const settings = await getSettings();

  // Fallback so the public site never crashes if settings haven't been seeded yet.
  const s = settings ?? {
    brandName: "PRIME",
    tagline: "Estates & Plots",
    logoUrl: null,
    phone: "+91 98765 43210",
    whatsapp: "919876543210",
    email: "hello@primeestates.in",
    address: "Hazratganj, Lucknow",
    city: "Lucknow",
    reraNumber: "",
    socialLinks: [],
    heroImageUrl: null,
    heroHeadline: "Find your *perfect* property in {city}.",
    heroSubheadline:
      "Flats, plots, villas and commercial spaces — every listing verified, every price checked against the market.",
    heroEyebrow: "{city} · Verified Listings · RERA Registered",
    theme: { primary: "#101828", accent: "#D9A441", background: "#FAF9F5" },
    stats: [],
    testimonials: [],
    footerAbout: "Trusted property partner since 2011.",
    footerDisclaimer: "Prices indicative.",
  };

  const themeStyle = {
    "--color-navy": s.theme.primary,
    "--color-gold": s.theme.accent,
    "--color-bg": s.theme.background,
  } as React.CSSProperties;

  return (
    <div style={themeStyle} className="min-h-screen flex flex-col">
      <Header settings={s} />
      <main className="flex-1">{children}</main>
      <Footer settings={s} />
      <WhatsAppFloat
        whatsapp={s.whatsapp}
        message={`Hi ${s.brandName} — I am looking for a property in ${s.city}.`}
      />
    </div>
  );
}
