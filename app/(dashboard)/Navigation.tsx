"use client";

import { Dashboard, Forum, Settings } from "@mui/icons-material";
import { usePathname } from "next/navigation";
import React from "react";

function Navigation() {
  const pathname = usePathname();

  return (
    <nav aria-label="Mobile navigation" className="fixed inset-x-0 bottom-0 z-50 px-5 pb-2 pt-2">
      <div className="relative mx-auto flex h-[76px] max-w-[430px] items-center justify-between rounded-[26px] border border-white/10 bg-[#171127] px-3 shadow-[0_18px_50px_rgba(25,15,48,0.3)]">
        {/* overview */}
        <a href="/dashboard" aria-current={pathname === "/dashboard" ? "page" : undefined} className="group relative flex h-full flex-1 flex-col items-center justify-center gap-1 text-[#B9AECF]">
          {pathname === "/dashboard" && <span className="absolute top-0 h-[3px] w-7 rounded-b-full bg-[#A78BFA] shadow-[0_0_12px_#A78BFA]" />}
          <span className="material-symbols-outlined text-[23px] text-[#C4A9FF]" style={{ fontVariationSettings: "'FILL' 1" }} aria-hidden="true">
            <Dashboard fontSize="medium" />
          </span>
          <span className="text-[9px] font-bold tracking-wide text-white">Home</span>
        </a>

        <a
          href="/dashboard-messages"
          className="group relative -mt-8 flex h-[66px] w-[66px] shrink-0 flex-col items-center justify-center rounded-[22px] border border-[#A78BFA]/50 bg-gradient-to-br from-[#9067FF] via-[#7957F5] to-[#633DDE] text-white shadow-[0_8px_25px_rgba(121,87,245,0.45)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_30px_rgba(121,87,245,0.55)]">
          <span className="material-symbols-outlined relative text-[26px]" style={{ fontVariationSettings: "'FILL' 1" }} aria-hidden="true">
            <Forum fontSize="medium" />
          </span>
          <span className="relative mt-0.5 text-[8px] font-bold tracking-wider">INBOX</span>
          <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-[2px] border-[#171127] bg-[#D8C6FF]" />
        </a>

        {/* settings */}
        <a href="/dashboard-settings" aria-current={pathname === "/dashboard-settings" ? "page" : undefined} className="group flex h-full flex-1 flex-col items-center justify-center gap-1 text-[#8E849F] transition-colors hover:text-white">
          {pathname === "/dashboard-settings" && <span className="absolute top-0 h-[3px] w-7 rounded-b-full bg-[#A78BFA] shadow-[0_0_12px_#A78BFA]" />}
          <span className="material-symbols-outlined text-[23px]" aria-hidden="true">
            <Settings fontSize="medium" />
          </span>
          <span className="text-[9px] font-medium tracking-wide">Settings</span>
        </a>
      </div>
    </nav>
  );
}

export default Navigation;
