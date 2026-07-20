import { getSettings } from "@/lib/data/public";
import { BusinessProfileSection } from "@/components/admin/settings/BusinessProfileSection";
import { HeroBannerSection } from "@/components/admin/settings/HeroBannerSection";
import { AppearanceSection } from "@/components/admin/settings/AppearanceSection";
import { StatsSection } from "@/components/admin/settings/StatsSection";
import { TestimonialsSection } from "@/components/admin/settings/TestimonialsSection";
import { FooterSection } from "@/components/admin/settings/FooterSection";
import { LogoSection } from "@/components/admin/settings/LogoSection";
import { DangerZoneSection } from "@/components/admin/settings/DangerZoneSection";

export default async function AdminSettingsPage() {
  const settings = await getSettings();

  if (!settings) {
    return (
      <div>
        <h1 className="font-serif-brand text-[27px] mb-[22px]">Settings</h1>
        <p className="text-muted">Settings have not been seeded yet for this tenant.</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-serif-brand text-[27px] mb-[22px]">Settings</h1>
      <BusinessProfileSection settings={settings} />
      <LogoSection logoUrl={settings.logoUrl} />
      <HeroBannerSection settings={settings} />
      <AppearanceSection settings={settings} />
      <StatsSection stats={settings.stats} />
      <TestimonialsSection testimonials={settings.testimonials} />
      <FooterSection settings={settings} />
      <DangerZoneSection />
    </div>
  );
}
