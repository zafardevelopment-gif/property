"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: "📊" },
  { href: "/admin/properties", label: "Properties", icon: "🏢" },
  { href: "/admin/leads", label: "Leads", icon: "🎯", badgeKey: "leads" as const },
  { href: "/admin/visits", label: "Site Visits", icon: "📅" },
  { href: "/admin/reports", label: "Reports", icon: "📈" },
  { href: "/admin/settings", label: "Settings", icon: "⚙️" },
];

export function Sidebar({ newLeadCount }: { newLeadCount: number }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <aside className="bg-navy text-[#C6CCD8] p-3.5 flex flex-row md:flex-col flex-wrap items-center md:items-stretch gap-1">
      <div className="px-2.5 pb-0 md:pb-[18px] md:border-b border-white/10 md:mb-3.5">
        <div className="font-serif-brand text-[22px] text-white">
          PRIME<span className="text-gold">.</span>
        </div>
        <div className="eyebrow mt-1">Admin · CRM</div>
      </div>
      {NAV.map((item) => {
        const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-[11px] px-[13px] py-[11px] rounded-[10px] font-medium text-sm w-full text-left ${
              active ? "bg-gold text-navy font-bold" : "text-[#C6CCD8] hover:bg-white/[.06] hover:text-white"
            }`}
          >
            <span>{item.icon}</span>
            {item.label}
            {item.badgeKey === "leads" && newLeadCount > 0 && (
              <span
                className={`ml-auto text-[11px] font-bold rounded-full px-2 ${
                  active ? "bg-navy text-white" : "bg-red text-white"
                }`}
              >
                {newLeadCount}
              </span>
            )}
          </Link>
        );
      })}
      <div className="md:mt-auto md:pt-3.5 md:border-t border-white/10 w-full">
        <button
          onClick={handleLogout}
          className="flex items-center gap-[11px] px-[13px] py-[11px] rounded-[10px] font-medium text-sm w-full text-left text-[#C6CCD8] hover:bg-white/[.06] hover:text-white"
        >
          ← Logout
        </button>
      </div>
    </aside>
  );
}
