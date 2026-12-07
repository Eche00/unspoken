"use client";

import React, { useState } from "react";
import { Icon } from "./ui/Icon";

function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#EAE6F1] bg-[#F8F7FC]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6">
        <a href="#" className="flex items-center gap-2.5 rounded-lg">
          <img src="/logo.png" alt="Logo" className="h-10 w-full" />
        </a>

        <nav aria-label="Primary navigation" className="hidden items-center gap-8 md:flex">
          <a href="#how-it-works" className="text-sm font-semibold text-[#756F83] transition-colors hover:text-[#211B35]">
            How it works
          </a>
          <a href="#privacy" className="text-sm font-semibold text-[#756F83] transition-colors hover:text-[#211B35]">
            About
          </a>
          <a href="#preview" className="text-sm font-semibold text-[#756F83] transition-colors hover:text-[#211B35]">
            Live preview
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <a href="/get-link" className="inline-flex items-center justify-center rounded-full bg-[#633DDE] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#7957F5] active:scale-[.98]">
            Get Started
          </a>
          <button
            type="button"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#EAE6F1] md:hidden">
            <Icon>{mobileMenuOpen ? "close" : "menu"}</Icon>
          </button>
        </div>
      </div>
      {mobileMenuOpen && (
        <nav aria-label="Mobile navigation" className="flex flex-col gap-1 border-t border-[#EAE6F1] bg-white px-6 py-3 md:hidden">
          <a onClick={() => setMobileMenuOpen(false)} href="#how-it-works" className="rounded-lg px-3 py-2.5 text-sm font-semibold text-[#756F83]">
            How it works
          </a>
          <a onClick={() => setMobileMenuOpen(false)} href="#privacy" className="rounded-lg px-3 py-2.5 text-sm font-semibold text-[#756F83]">
            About
          </a>
          <a onClick={() => setMobileMenuOpen(false)} href="#preview" className="rounded-lg px-3 py-2.5 text-sm font-semibold text-[#756F83]">
            Live preview
          </a>
        </nav>
      )}
    </header>
  );
}

export default Header;
