"use client";

import { usePathname } from "next/navigation";

function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="sticky top-0 hidden h-screen w-[260px] shrink-0 flex-col justify-between border-r border-[#EAE6F1] bg-white p-5 lg:flex">
      <div className="flex flex-col gap-8">
        <a href="#" className="flex items-center gap-2.5 rounded-lg">
          <img src="/logo.png" alt="Logo" className="h-17 w-27 mx-auto" />
        </a>

        <nav aria-label="Dashboard navigation" className="flex flex-col gap-1.5">
          {[
            ["dashboard", "Overview", "/dashboard"],
            ["link", "Start", "/my-link"],
            ["inbox", "Messages", "/dashboard-messages"],
            ["forum", "Shared Messages", "/public-shared"],
            ["palette", "Profile & Appearance", "/dashboard-customize"],
            ["settings", "Settings", "/dashboard-settings"],
          ].map(([icon, label, href]) => {
            const active = pathname === href;

            return (
              <a key={href} href={href} className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 transition-colors ${active ? "bg-[#E9DFFF] font-semibold text-[#1D0061]" : "text-[#756F83] hover:bg-[#F8F7FC] hover:text-[#211B35]"}`}>
                <span className="material-symbols-outlined text-[20px]" style={active ? { fontVariationSettings: "'FILL' 1" } : undefined} aria-hidden="true">
                  {icon}
                </span>
                <span className="text-sm font-semibold">{label}</span>

                {href === "/dashboard-messages" && <span className="ml-auto rounded-full bg-[#FFECEF] px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[#3F001B]">4</span>}
              </a>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center gap-3 border-t border-[#EAE6F1] px-2 pt-4">
        <img src="/hero1.jpg" alt="Eche Okafor" className="h-10 w-10 shrink-0 rounded-full object-cover ring-2 ring-[#E9DFFF]" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-[#211B35]">Eche Okafor</p>
          <p className="truncate text-[13px] text-[#756F83]">@echecodes</p>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
