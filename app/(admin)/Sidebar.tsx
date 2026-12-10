"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { collection, getCountFromServer, query, where } from "firebase/firestore";
import { DashboardRounded, ForumRounded, PeopleAltRounded, LogoutRounded, AdminPanelSettingsRounded } from "@mui/icons-material";
import { auth, db } from "@/lib/firebase";
import { getUser, type UnspknUser } from "@/utils/getUser";

const navItems: { icon: ReactNode; label: string; href: string; badge?: "unread" }[] = [
  { icon: <DashboardRounded />, label: "Overview", href: "/overview" },
  { icon: <ForumRounded />, label: "Messages", href: "/all-messages", badge: "unread" },
  { icon: <PeopleAltRounded />, label: "Users", href: "/users" },
];

function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const [user, setUser] = useState<UnspknUser | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [unread, setUnread] = useState<number | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  // signed-in profile
  useEffect(() => {
    let mounted = true;
    getUser()
      .then((u) => mounted && setUser(u))
      .catch((err) => console.error("Sidebar profile error:", err))
      .finally(() => mounted && setLoadingUser(false));
    return () => {
      mounted = false;
    };
  }, []);

  // live-ish unread count; refreshed on every page change
  useEffect(() => {
    let mounted = true;
    getCountFromServer(query(collection(db, "messages"), where("read", "==", false)))
      .then((snap) => mounted && setUnread(snap.data().count))
      .catch(() => mounted && setUnread(null));
    return () => {
      mounted = false;
    };
  }, [pathname]);

  const handleSignOut = async () => {
    try {
      setSigningOut(true);
      await signOut(auth);
      router.replace("/get-link");
    } finally {
      setSigningOut(false);
    }
  };

  const u = user as any;
  const username: string = u?.username || "";
  const displayName: string = u?.displayName || u?.name || auth.currentUser?.displayName || username || "Admin";
  const photo: string = u?.photoURL || u?.photo || auth.currentUser?.photoURL || "";
  const initial = (displayName || "?").charAt(0).toUpperCase();

  return (
    <aside className="sticky top-0 hidden h-screen w-[260px] shrink-0 flex-col border-r border-[#ECE8F2] bg-white lg:flex">
      {/* brand */}
      <div className="px-5 pb-2 pt-6">
        <Link href="/overview" className="flex items-center justify-center rounded-xl py-2 focus-visible:outline-2 focus-visible:outline-[#7957F5]">
          <img src="/logo.png" alt="Unspkn" className="h-12 w-auto object-contain" />
        </Link>
      </div>

      {/* workspace label */}
      <div className="mx-5 mt-4 flex items-center gap-2 rounded-xl bg-[#F8F5FF] px-3 py-2.5">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#7957F5] text-white">
          <AdminPanelSettingsRounded sx={{ fontSize: 16 }} />
        </span>
        <div className="min-w-0">
          <p className="text-[12px] font-bold text-[#241B35]">Admin workspace</p>
          <p className="text-[10px] text-[#918A9F]">Platform tools</p>
        </div>
      </div>

      {/* nav */}
      <nav aria-label="Dashboard navigation" className="mt-6 flex flex-1 flex-col gap-1 px-3">
        <p className="mb-1 px-3 text-[10px] font-semibold text-[#B4ADBF]">Menu</p>
        {navItems.map(({ icon, label, href, badge }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 transition ${active ? "bg-[#F1ECFF] text-[#7957F5]" : "text-[#756F83] hover:bg-[#F8F7FC] hover:text-[#211B35]"}`}>
              {active && <span className="absolute -left-3 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-[#7957F5]" />}
              <span
                aria-hidden="true"
                className={`flex h-8 w-8 items-center justify-center rounded-lg transition [&>svg]:text-[19px] ${active ? "bg-white text-[#7957F5] shadow-[0_2px_8px_rgba(121,87,245,0.15)]" : "text-[#A19AAC] group-hover:text-[#51476A]"}`}>
                {icon}
              </span>
              <span className="text-[13px] font-semibold">{label}</span>

              {badge === "unread" && !!unread && (
                <span className="ml-auto rounded-full bg-[#FFF3E6] px-2 py-0.5 text-[10px] font-bold tabular-nums text-[#D88732]" title={`${unread} unread messages`}>
                  {unread > 99 ? "99+" : unread}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* signed-in user */}
      <div className="border-t border-[#F1EEF5] p-4">
        <div className="flex items-center gap-3 rounded-2xl bg-[#FBFAFD] p-2.5">
          {loadingUser ? (
            <div className="h-10 w-10 shrink-0 animate-pulse rounded-full bg-[#EFECF5]" />
          ) : photo ? (
            <img src={photo} alt={displayName} className="h-10 w-10 shrink-0 rounded-full object-cover ring-2 ring-[#E9DFFF]" />
          ) : (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#EEE7FF] to-[#DCCEFF] text-sm font-bold text-[#7957F5] ring-2 ring-[#E9DFFF]">{initial}</div>
          )}

          <div className="min-w-0 flex-1">
            {loadingUser ? (
              <>
                <div className="h-3 w-24 animate-pulse rounded bg-[#EFECF5]" />
                <div className="mt-1.5 h-2.5 w-16 animate-pulse rounded bg-[#F3F0F8]" />
              </>
            ) : (
              <>
                <p className="truncate text-[13px] font-bold text-[#211B35]">{displayName}</p>
                <p className="truncate text-[11px] text-[#918A9F]">{username ? `@${username}` : "Signed in"}</p>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            aria-label="Sign out"
            title="Sign out"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#A19AAC] transition hover:bg-[#FFF0F0] hover:text-red-500 disabled:opacity-50">
            <LogoutRounded sx={{ fontSize: 17 }} />
          </button>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
