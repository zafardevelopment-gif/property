import Link from "next/link";
import { Suspense } from "react";
import { getSettings, getActiveProperties } from "@/lib/data/public";
import { parseHeroText } from "@/components/site/HeroHeadline";
import { SearchBox } from "@/components/site/SearchBox";
import { ListingsSection } from "@/components/site/ListingsSection";
import { ListWithUsForm } from "@/components/site/ListWithUsForm";

const CATEGORY_DEFS = [
  { type: "FLAT", icon: "🏢", name: "Flats & Apartments" },
  { type: "PLOT", icon: "📐", name: "Plots & Land" },
  { type: "VILLA", icon: "🏡", name: "Villas & Houses" },
  { type: "SHOP", icon: "🏬", name: "Commercial" },
] as const;

const WHY_US = [
  { icon: "✅", title: "Verified Listings", text: "Every property is physically inspected and document-checked before it goes live." },
  { icon: "⚖️", title: "Fair Pricing", text: "Each listing shows how its price compares to the locality median — no overpaying." },
  { icon: "📜", title: "Legal Assistance", text: "Registry, mutation, RERA compliance and agreement drafting handled end-to-end." },
  { icon: "🏦", title: "Home Loan Help", text: "Tie-ups with leading banks. Best rates negotiated, paperwork done for you." },
];

export default async function HomePage() {
  const [settings, properties] = await Promise.all([getSettings(), getActiveProperties()]);

  const city = settings?.city ?? "Lucknow";
  const heroEyebrow = (settings?.heroEyebrow ?? "{city} · Verified Listings · RERA Registered").replaceAll(
    "{city}",
    city
  );
  const heroHeadline = settings?.heroHeadline ?? "Find your *perfect* property in {city}.";
  const heroSubheadline =
    settings?.heroSubheadline ??
    "Flats, plots, villas and commercial spaces — every listing verified, every price checked against the market.";
  const stats = settings?.stats ?? [];
  const testimonials = settings?.testimonials ?? [];

  const categoryCounts = CATEGORY_DEFS.map((c) => ({
    ...c,
    count: properties.filter((p) => p.type === c.type).length,
  }));

  return (
    <>
      <section
        className="text-white text-center py-[78px] px-4"
        style={{
          backgroundImage: settings?.heroImageUrl
            ? `linear-gradient(rgba(13,20,35,.82),rgba(13,20,35,.88)), url('${settings.heroImageUrl}')`
            : "linear-gradient(rgba(13,20,35,.82),rgba(13,20,35,.88)), url('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1600&q=70')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="wrap max-w-[1240px] mx-auto">
          <div className="eyebrow">{heroEyebrow}</div>
          <h1 className="font-serif-brand text-[clamp(32px,4.6vw,54px)] font-bold my-3.5">
            {parseHeroText(heroHeadline, city)}
          </h1>
          <p className="text-[#C6CCD8] max-w-[620px] mx-auto mb-[30px] text-base">{heroSubheadline}</p>
          <SearchBox />
        </div>
      </section>

      {stats.length > 0 && (
        <div className="bg-navy text-white py-[26px]">
          <div className="wrap max-w-[1240px] mx-auto flex justify-around flex-wrap gap-[18px] text-center">
            {stats.map((s, i) => (
              <div key={i}>
                <div className="font-serif-brand text-[28px] font-bold text-gold">{s.value}</div>
                <div className="text-[12.5px] text-[#C6CCD8] mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Suspense>
        <ListingsSection properties={properties} city={city} />
      </Suspense>

      <section className="py-[52px] bg-white border-t border-b border-line">
        <div className="wrap max-w-[1240px] mx-auto px-[22px]">
          <div className="text-center max-w-[640px] mx-auto mb-[34px]">
            <span className="eyebrow">Browse by category</span>
            <h2 className="font-serif-brand text-[33px] font-bold mt-2.5">
              What are you <em className="text-gold not-italic">looking</em> for?
            </h2>
          </div>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-[18px]">
            {categoryCounts.map((c) => (
              <Link
                key={c.type}
                href={`/?type=${c.type}#listings`}
                className="bg-white border border-line rounded-[14px] p-[26px_22px] text-center transition hover:-translate-y-[3px] hover:shadow-[0_6px_24px_rgba(16,24,40,.08)] hover:border-gold block"
              >
                <div className="text-[30px]">{c.icon}</div>
                <h4 className="font-serif-brand text-[19px] mt-2.5 mb-1">{c.name}</h4>
                <p className="text-muted text-[13px]">{c.count} active listings</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-[52px]" id="why">
        <div className="wrap max-w-[1240px] mx-auto px-[22px]">
          <div className="text-center max-w-[640px] mx-auto mb-[34px]">
            <span className="eyebrow">Why choose us</span>
            <h2 className="font-serif-brand text-[33px] font-bold mt-2.5">
              Property, done <em className="text-gold not-italic">properly</em>.
            </h2>
          </div>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(230px,1fr))] gap-[18px]">
            {WHY_US.map((w) => (
              <div key={w.title} className="bg-white border border-line rounded-[14px] p-[26px]">
                <div className="w-[46px] h-[46px] rounded-xl bg-gold-soft flex items-center justify-center text-[21px] mb-3.5">
                  {w.icon}
                </div>
                <h4 className="text-base mb-1.5">{w.title}</h4>
                <p className="text-muted text-[13.5px]">{w.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {testimonials.length > 0 && (
        <section className="py-[52px] bg-white border-t border-line">
          <div className="wrap max-w-[1240px] mx-auto px-[22px]">
            <div className="text-center max-w-[640px] mx-auto mb-[34px]">
              <span className="eyebrow">Testimonials</span>
              <h2 className="font-serif-brand text-[33px] font-bold mt-2.5">
                Clients who found <em className="text-gold not-italic">home</em>.
              </h2>
            </div>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(230px,1fr))] gap-[18px]">
              {testimonials.map((t) => (
                <div key={t.id} className="bg-white border border-line rounded-[14px] p-6">
                  <div className="text-gold tracking-[2px]">{"★".repeat(t.rating)}</div>
                  <p className="my-3 text-sm text-[#3a4150]">&quot;{t.text}&quot;</p>
                  <div className="flex items-center gap-[11px]">
                    <div className="w-10 h-10 rounded-full bg-navy text-gold flex items-center justify-center font-serif-brand font-bold">
                      {t.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .slice(0, 2)}
                    </div>
                    <div>
                      <b className="block text-sm">{t.name}</b>
                      <span className="text-xs text-muted">{t.role}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="py-[52px]" id="contact">
        <div className="wrap max-w-[1240px] mx-auto px-[22px]">
          <div className="bg-gradient-to-r from-navy to-[#0c1526] rounded-[18px] text-white p-6 sm:p-[44px_40px] grid grid-cols-1 md:grid-cols-[1.2fr_1fr] gap-[34px] items-center border border-gold/25">
            <div>
              <span className="eyebrow">List with us</span>
              <h2 className="font-serif-brand text-[30px] mt-1">
                Want to sell or rent your <em className="text-gold not-italic">property?</em>
              </h2>
              <p className="text-[#C6CCD8] mt-2.5 text-[14.5px]">
                List your flat, plot or commercial space with us. Verified buyers, fair-price guidance and full
                legal support — from listing to registry.
              </p>
              <p className="mt-4">
                📞 <b className="text-white">{settings?.phone}</b> · <span>{settings?.address}</span>
              </p>
            </div>
            <ListWithUsForm city={city} />
          </div>
        </div>
      </section>
    </>
  );
}
