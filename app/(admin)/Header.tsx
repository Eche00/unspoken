"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { getUser, type UnspknUser } from "@/utils/getUser";

function Header() {
  const [user, setUser] = useState<UnspknUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    getUser()
      .then((currentUser) => {
        if (mounted) setUser(currentUser);
      })
      .catch((err) => console.error("Header: unable to load user:", err))
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const initial = user?.username?.charAt(0).toUpperCase() ?? "";
  const label = user?.username ? `Open settings for @${user.username}` : "Open settings";

  return (
    <header className="bg-gradient-to-b from-[#130F25] via-[#1D1738] to-[#633DDE] sticky top-0 z-40 flex h-[76px] w-full items-center justify-between px-5">
      <Link href="/dashboard" className="flex items-center rounded-lg">
        <img src="/logolight.png" alt="Unspkn" className="h-12 w-20 object-contain" />
      </Link>

      <Link href="/dashboard" aria-label={label} className="relative rounded-full p-[3px] transition-transform duration-200 active:scale-95">
        <span className="absolute inset-0 rounded-full bg-gradient-to-br from-[#A78BFA] via-[#7957F5] to-[#D8C6FF]" />

        {loading ? (
          <span className="relative block h-10 w-10 animate-pulse rounded-full border-2 border-white bg-[#E9DFFF]" />
        ) : user?.photoURL ? (
          <img src={user.photoURL || "/profile.jpeg"} alt={`@${user.username}`} className="relative h-10 w-10 rounded-full border-2 border-white object-cover" />
        ) : (
          <span className="relative flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-[#7957F5] to-[#633DDE] text-sm font-bold text-white">{initial}</span>
        )}

        {user && <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-[#27C98B]" />}
      </Link>
    </header>
  );
}

export default Header;
