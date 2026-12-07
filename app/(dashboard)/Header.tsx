import React from "react";

function Header() {
  return (
    <header className="sticky top-0 z-40 w-full flex h-[76px] items-center justify-between bg-none px-5">
      <a href="/" className="flex items-center rounded-lg">
        <img src="/logolight.png" alt="Logo" className="h-12 w-20" />
      </a>

      <button type="button" aria-label="Open profile" className="relative rounded-full p-[3px] transition-transform duration-200 active:scale-95">
        <span className="absolute inset-0 rounded-full bg-gradient-to-br from-[#A78BFA] via-[#7957F5] to-[#D8C6FF]" />
        <img src="/hero1.jpeg" alt="Eche avatar" className="relative h-10 w-10 rounded-full border-2 border-white object-cover" />
        <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-[#27C98B]" />
      </button>
    </header>
  );
}

export default Header;
