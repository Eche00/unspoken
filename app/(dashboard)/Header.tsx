"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { getUser, type UnspknUser } from "@/utils/getUser";
import { useRouter } from "next/navigation";

function Header() {
  const [user, setUser] = useState<UnspknUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const isAdmin = user?.username?.toLowerCase() === "eche_codes";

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
    <header className="sticky top-0 z-40 flex h-[76px] w-full items-center justify-between bg-none px-5">
      <Link href="/dashboard" className="flex items-center rounded-lg">
        <img src="/logolight.png" alt="Unspkn" className="h-12 w-20 object-contain" />
      </Link>

      <div aria-label={label} className="relative rounded-full p-[3px] transition-transform duration-200 active:scale-95">
        {loading ? (
          <span className="relative block h-10 w-10 animate-pulse rounded-full border-2 border-white bg-[#E9DFFF]" />
        ) : (
          <button
            type="button"
            onClick={isAdmin ? () => router.push("/overview") : undefined}
            disabled={!isAdmin}
            aria-label={isAdmin ? "Open admin overview" : `@${user?.username}`}
            title={isAdmin ? "Admin overview" : undefined}
            className={`relative rounded-full ${isAdmin ? "cursor-pointer transition hover:ring-2 hover:ring-[#7957F5]/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7957F5]" : "cursor-default"}`}>
            {user?.photoURL ? (
              <img src={user.photoURL} alt={`@${user.username}`} className="h-10 w-10 rounded-full border-2 border-white object-cover" />
            ) : (
              <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-[#7957F5] to-[#633DDE] text-sm font-bold text-white">{initial}</span>
            )}
          </button>
        )}
        {user && <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-[#27C98B]" />}
      </div>
    </header>
  );
}

export default Header;
