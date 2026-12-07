import React from "react";
import { Icon } from "./ui/Icon";

function Footer() {
  return (
    <footer className="border-t border-[#EAE6F1] bg-white py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-6 sm:flex-row">
        <a href="#" className="flex items-center gap-2.5 rounded-lg">
          <img src="/logo.png" alt="Logo" className="h-10 w-full" />
        </a>
        <nav aria-label="Footer navigation" className="flex flex-wrap items-center justify-center gap-6">
          <a href="#privacy" className="text-[13px] text-[#756F83] hover:text-[#211B35]">
            About
          </a>
          <a href="#privacy" className="text-[13px] text-[#756F83] hover:text-[#211B35]">
            Privacy Policy
          </a>
        </nav>
        <p className="text-[13px] text-[#756F83]">© 2026 Unspoken. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;
