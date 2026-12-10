"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  CheckCircleRounded,
  ContentCopyRounded,
  IosShareRounded,
  LinkRounded,
  LockOutlined,
  WhatsApp,
  Telegram,
  MailOutlineRounded,
  RefreshRounded,
  PeopleAltRounded,
  ForumRounded,
  ImageRounded,
  MarkEmailUnreadRounded,
  ChevronRightRounded,
  AccessTimeRounded,
  AdminPanelSettingsRounded,
  TrendingUpRounded,
} from "@mui/icons-material";
import { getUser, type UnspknUser } from "@/utils/getUser";
import { getAdminData } from "@/utils/admin";

const ADMIN_USERNAME = "eche_codes";
const SHARE_TEXT = "Say what's on your mind. Your identity stays hidden.";

interface AdminData {
  overview: { totalUsers: number; totalMessages: number; totalImages: number; unreadMessages: number; readMessages: number };
  users: { uid: string; username?: string; bio?: string; photo?: string; createdAt?: any }[];
  messages: { id: string; recipientUsername?: string; message?: string; read?: boolean; createdAt?: any }[];
}

const toDate = (value: any) => {
  if (!value) return null;
  const date = typeof value.toDate === "function" ? value.toDate() : new Date(value);
  return isNaN(date.getTime()) ? null : date;
};

const formatDate = (value: any) => {
  const date = toDate(value);
  return date ? new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" }).format(date) : "Recently";
};

const formatTime = (value: any) => {
  const date = toDate(value);
  return date ? new Intl.DateTimeFormat("en", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(date) : "Recently";
};

function Page() {
  const [copied, setCopied] = useState(false);
  const [user, setUser] = useState<UnspknUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [admin, setAdmin] = useState<AdminData | null>(null);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState("");

  const isAdmin = user?.username?.toLowerCase() === ADMIN_USERNAME;
  const profileLink = user?.username ? `https://unspoken-7omc.vercel.app/u/${encodeURIComponent(user.username)}` : "";
  const displayLink = profileLink.replace(/^https?:\/\//, "");
  const ready = !loading && !!profileLink;

  useEffect(() => {
    let mounted = true;

    const fetchUser = async () => {
      try {
        const currentUser = await getUser();
        if (!mounted) return;
        if (!currentUser) {
          setError("Please sign in to access your personal link.");
          return;
        }
        setUser(currentUser);
      } catch (err) {
        if (mounted) setError(err instanceof Error ? err.message : "Unable to load your profile.");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchUser();
    return () => {
      mounted = false;
    };
  }, []);

  const fetchAdmin = async () => {
    try {
      setAdminLoading(true);
      setAdminError("");
      const result = await getAdminData();
      setAdmin(result as AdminData);
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : "Unable to load platform data.");
    } finally {
      setAdminLoading(false);
    }
  };

  // platform data is only requested for the admin account
  useEffect(() => {
    if (isAdmin) fetchAdmin();
  }, [isAdmin]);

  const handleCopyLink = async () => {
    if (!profileLink) return;
    try {
      await navigator.clipboard.writeText(profileLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt("Copy your Unspoken link:", profileLink);
    }
  };

  const handleShareLink = async () => {
    if (!profileLink) return;
    if (navigator.share) {
      try {
        await navigator.share({ title: "Send me an anonymous message", text: SHARE_TEXT, url: profileLink });
      } catch (err) {
        if ((err as Error).name !== "AbortError") await handleCopyLink();
      }
    } else {
      await handleCopyLink();
    }
  };

  const encoded = encodeURIComponent(`${SHARE_TEXT} ${profileLink}`);
  const quickShares = [
    { label: "WhatsApp", icon: <WhatsApp sx={{ fontSize: 18 }} />, href: `https://wa.me/?text=${encoded}` },
    { label: "Telegram", icon: <Telegram sx={{ fontSize: 18 }} />, href: `https://t.me/share/url?url=${encodeURIComponent(profileLink)}&text=${encodeURIComponent(SHARE_TEXT)}` },
    { label: "Email", icon: <MailOutlineRounded sx={{ fontSize: 18 }} />, href: `mailto:?subject=${encodeURIComponent("Send me an anonymous message")}&body=${encoded}` },
  ];

  // platform numbers
  const overview = admin?.overview;
  const totalMessages = overview?.totalMessages ?? 0;
  const readPercentage = totalMessages ? Math.round(((overview?.readMessages ?? 0) / totalMessages) * 100) : 0;

  const platformStats = [
    { label: "Total users", note: "Registered accounts", value: overview?.totalUsers ?? 0, icon: <PeopleAltRounded fontSize="small" />, color: "#7957F5", bg: "#F1ECFF", href: "/users" },
    { label: "Messages", note: "Anonymous messages", value: totalMessages, icon: <ForumRounded fontSize="small" />, color: "#3286DC", bg: "#EAF4FF", href: "/all-messages" },
    { label: "Profile photos", note: "Community photos", value: overview?.totalImages ?? 0, icon: <ImageRounded fontSize="small" />, color: "#159B77", bg: "#E8F8F1", href: "/users" },
    { label: "Unread", note: "Awaiting attention", value: overview?.unreadMessages ?? 0, icon: <MarkEmailUnreadRounded fontSize="small" />, color: "#E69A42", bg: "#FFF3E5", href: "/all-messages" },
  ];

  const recentMessages = (admin?.messages ?? []).slice(0, 4);
  const recentUsers = [...(admin?.users ?? [])].sort((a, b) => (toDate(b.createdAt)?.getTime() ?? 0) - (toDate(a.createdAt)?.getTime() ?? 0)).slice(0, 4);

  return (
    <main className="w-full bg-[#F8F7FB] px-4 py-6 text-[#211B35] antialiased sm:px-7 sm:py-8 lg:px-10">
      <div className="mx-auto flex w-full max-w-[1500px] flex-col gap-7">
        {/* ───────── profile header ───────── */}
        <header className="relative overflow-hidden rounded-[24px] bg-[#24134D] p-6 text-white shadow-[0_12px_35px_rgba(46,24,91,0.12)] sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-40 h-[380px] w-[380px] rounded-full border border-white/[0.08]" />
          <div className="pointer-events-none absolute -right-4 -top-28 h-[300px] w-[300px] rounded-full border border-white/[0.08]" />
          <div className="pointer-events-none absolute -bottom-32 right-[30%] h-64 w-64 rounded-full bg-[#7957F5]/20 blur-[75px]" />

          <div className="relative z-10 grid gap-7 lg:grid-cols-[1fr_minmax(0,460px)] lg:items-center">
            {/* identity */}
            <div className="flex items-center gap-4 sm:gap-5">
              <div className="relative shrink-0">
                {loading ? (
                  <div className="h-[76px] w-[76px] animate-pulse rounded-[24px] bg-white/10 sm:h-[88px] sm:w-[88px]" />
                ) : (
                  <img src={user?.photoURL || "/profile.jpeg"} alt="Your profile picture" className="h-[76px] w-[76px] rounded-[24px] border border-white/20 object-cover shadow-[0_8px_25px_rgba(121,87,245,0.4)] sm:h-[88px] sm:w-[88px]" />
                )}
                {ready && <span className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-[3px] border-[#24134D] bg-[#31C48D]" />}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="truncate text-[24px] font-bold tracking-[-0.8px] sm:text-[30px]">{loading ? "Loading…" : user?.username ? `@${user.username}` : "Not signed in"}</h1>
                  {isAdmin && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.08] px-2.5 py-1 text-[10px] font-bold text-[#D8CBFF]">
                      <AdminPanelSettingsRounded sx={{ fontSize: 13 }} /> Admin
                    </span>
                  )}
                </div>
                <p className="mt-1.5 max-w-[420px] text-[12px] leading-6 text-[#C5B9DF] sm:text-[13px]">{ready ? "Your link is live. Share it anywhere and let people send you anonymous messages." : "Preparing your personal Unspoken link."}</p>
                <div className="mt-2 flex items-center gap-1.5 text-[#BFA9FF]">
                  <LockOutlined sx={{ fontSize: 13 }} />
                  <span className="text-[11px] font-medium">Senders stay anonymous. Always.</span>
                </div>
              </div>
            </div>

            {/* link + actions */}
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={handleCopyLink}
                disabled={!ready}
                className="group flex items-center gap-3 rounded-[16px] border border-white/15 bg-white/[0.08] p-3 text-left backdrop-blur-sm transition hover:bg-white/[0.13] disabled:cursor-default">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] bg-white/10 text-[#D8CBFF]">
                  <LinkRounded sx={{ fontSize: 20 }} />
                </span>
                <span className="min-w-0 flex-1 truncate text-[13px] font-semibold sm:flex hidden">{loading ? <span className="block h-3 w-40 animate-pulse rounded bg-white/15" /> : displayLink || "Link unavailable"}</span>
                <span className="min-w-0 flex-1 truncate text-[13px] font-semibold sm:hidden">{loading ? <span className="block h-3 w-40 animate-pulse rounded bg-white/15" /> : displayLink.slice(0, 20) || "Link unavailable"}..</span>
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition ${copied ? "bg-[#31C48D] text-white" : "bg-white/10 text-[#D8CBFF] group-hover:bg-white/20"}`}>
                  {copied ? <CheckCircleRounded sx={{ fontSize: 17 }} /> : <ContentCopyRounded sx={{ fontSize: 15 }} />}
                </span>
              </button>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleShareLink}
                  disabled={!ready}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-white py-3 text-[12px] font-bold text-[#321D65] transition hover:bg-[#F0EAFE] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50">
                  <IosShareRounded sx={{ fontSize: 17 }} /> Share link
                </button>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  disabled={!ready}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/[0.07] py-3 text-[12px] font-bold text-white transition hover:bg-white/[0.14] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50">
                  {copied ? <CheckCircleRounded sx={{ fontSize: 17 }} /> : <ContentCopyRounded sx={{ fontSize: 16 }} />}
                  {copied ? "Copied" : "Copy link"}
                </button>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] font-medium text-[#C5B9DF]">Send to</span>
                {quickShares.map((item) => (
                  <a
                    key={item.label}
                    href={ready ? item.href : undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Share on ${item.label}`}
                    aria-disabled={!ready}
                    className={`flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/[0.07] text-white transition ${ready ? "hover:bg-white/[0.16]" : "pointer-events-none opacity-50"}`}>
                    {item.icon}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {error && (
            <div role="alert" className="relative z-10 mt-6 flex items-center justify-between gap-3 rounded-xl bg-[#FFF0F0] px-4 py-3">
              <p className="text-[12px] font-semibold text-red-600">{error}</p>
              <button type="button" onClick={() => window.location.reload()} className="flex shrink-0 items-center gap-1 text-[12px] font-bold text-red-600 hover:text-red-700">
                <RefreshRounded sx={{ fontSize: 16 }} /> Retry
              </button>
            </div>
          )}
        </header>

        {/* ───────── platform overview (admin only) ───────── */}
        {isAdmin && (
          <section className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-[17px] font-bold tracking-[-0.3px] text-[#211B35]">Platform overview</h2>
                <p className="mt-0.5 text-[11px] text-[#A19AAC]">Live numbers from across Unspkn</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={fetchAdmin}
                  disabled={adminLoading}
                  className="flex items-center gap-1.5 rounded-xl border border-[#EAE6F1] bg-white px-3.5 py-2.5 text-[11px] font-bold text-[#51476A] transition hover:border-[#D8CCFA] hover:text-[#7957F5] disabled:opacity-50">
                  <RefreshRounded sx={{ fontSize: 16 }} className={adminLoading ? "animate-spin" : ""} /> Refresh
                </button>
                <Link href="/overview" className="flex items-center gap-0.5 rounded-xl bg-[#7957F5] px-3.5 py-2.5 text-[11px] font-bold text-white transition hover:bg-[#6845E5]">
                  Full dashboard <ChevronRightRounded sx={{ fontSize: 17 }} />
                </Link>
              </div>
            </div>

            {adminError && !admin && <div className="rounded-[20px] border border-[#F5D5D5] bg-[#FFF7F7] p-5 text-[12px] font-semibold text-red-600">{adminError}</div>}

            {/* stats */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
              {platformStats.map((stat) =>
                adminLoading && !admin ? (
                  <div key={stat.label} className="h-[132px] animate-pulse rounded-[20px] bg-white" />
                ) : (
                  <Link key={stat.label} href={stat.href} className="rounded-[20px] border border-[#ECE8F2] bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#D8CDF7] hover:shadow-[0_15px_35px_rgba(49,29,89,0.07)] sm:p-5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-[13px]" style={{ backgroundColor: stat.bg, color: stat.color }}>
                      {stat.icon}
                    </span>
                    <p className="mt-4 text-[11px] font-medium text-[#8E879C] sm:text-[12px]">{stat.label}</p>
                    <p className="mt-0.5 text-[26px] font-bold tracking-[-1.2px] text-[#241B35] sm:text-[30px]">{stat.value.toLocaleString()}</p>
                    <p className="mt-1 hidden text-[10px] font-medium text-[#AAA3B5] sm:block">{stat.note}</p>
                  </Link>
                ),
              )}
            </div>

            {admin && (
              <div className="grid grid-cols-1 gap-5 xl:grid-cols-[0.9fr_1fr_1.2fr]">
                {/* read rate */}
                <div className="rounded-[22px] border border-[#ECE8F2] bg-white p-5 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-[14px] font-bold text-[#241B35]">Message activity</h3>
                      <p className="mt-0.5 text-[11px] text-[#A19AAC]">Read vs unread</p>
                    </div>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F1ECFF] text-[#7957F5]">
                      <TrendingUpRounded sx={{ fontSize: 19 }} />
                    </span>
                  </div>

                  <p className="mt-6 text-[38px] font-bold tracking-[-2px] text-[#7957F5]">{readPercentage}%</p>
                  <p className="text-[11px] text-[#A19AAC]">of messages have been read</p>

                  <div className="mt-5 flex h-[10px] w-full overflow-hidden rounded-full bg-[#F2EFF7]">
                    <div className="h-full bg-gradient-to-r from-[#7957F5] to-[#A88BFF] transition-all duration-700" style={{ width: `${readPercentage}%` }} />
                    <div className="h-full bg-gradient-to-r from-[#F2B66C] to-[#E99A42] transition-all duration-700" style={{ width: `${totalMessages ? 100 - readPercentage : 0}%` }} />
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-[#F8F5FF] p-3.5">
                      <p className="text-[10px] font-semibold text-[#8E81A9]">Read</p>
                      <p className="mt-1 text-[20px] font-bold text-[#352653]">{(overview?.readMessages ?? 0).toLocaleString()}</p>
                    </div>
                    <div className="rounded-2xl bg-[#FFF8EF] p-3.5">
                      <p className="text-[10px] font-semibold text-[#AA895F]">Unread</p>
                      <p className="mt-1 text-[20px] font-bold text-[#714A20]">{(overview?.unreadMessages ?? 0).toLocaleString()}</p>
                    </div>
                  </div>
                </div>

                {/* newest users */}
                <div className="overflow-hidden rounded-[22px] border border-[#ECE8F2] bg-white">
                  <div className="flex items-center justify-between border-b border-[#F1EEF5] px-5 py-4">
                    <h3 className="text-[14px] font-bold text-[#241B35]">Newest users</h3>
                    <Link href="/users" className="flex items-center text-[11px] font-bold text-[#7957F5] hover:text-[#5E3AD6]">
                      View all <ChevronRightRounded sx={{ fontSize: 17 }} />
                    </Link>
                  </div>
                  <div className="divide-y divide-[#F3F0F6]">
                    {recentUsers.length ? (
                      recentUsers.map((u) => (
                        <div key={u.uid} className="flex items-center gap-3 px-5 py-3.5">
                          {u.photo ? (
                            <img src={u.photo} alt={u.username || "User"} className="h-10 w-10 shrink-0 rounded-full border border-[#EEEAF5] object-cover" />
                          ) : (
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#EEE7FF] to-[#DCCEFF] text-xs font-bold text-[#7957F5]">{u.username?.charAt(0).toUpperCase() || "?"}</div>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[12px] font-bold text-[#302943]">@{u.username || "unknown"}</p>
                            <p className="truncate text-[10px] text-[#A19AAC]">{u.bio || "No bio added yet"}</p>
                          </div>
                          <p className="shrink-0 text-[10px] font-medium text-[#8D859B]">{formatDate(u.createdAt)}</p>
                        </div>
                      ))
                    ) : (
                      <p className="px-5 py-10 text-center text-[11px] text-[#9891A5]">No registered users yet.</p>
                    )}
                  </div>
                </div>

                {/* latest messages */}
                <div className="overflow-hidden rounded-[22px] border border-[#ECE8F2] bg-white">
                  <div className="flex items-center justify-between border-b border-[#F1EEF5] px-5 py-4">
                    <h3 className="text-[14px] font-bold text-[#241B35]">Latest messages</h3>
                    <Link href="/all-messages" className="flex items-center text-[11px] font-bold text-[#7957F5] hover:text-[#5E3AD6]">
                      View all <ChevronRightRounded sx={{ fontSize: 17 }} />
                    </Link>
                  </div>
                  <div className="divide-y divide-[#F3F0F6]">
                    {recentMessages.length ? (
                      recentMessages.map((m) => (
                        <div key={m.id} className="px-5 py-3.5">
                          <div className="mb-1 flex items-center justify-between gap-2">
                            <p className="truncate text-[11px] font-bold text-[#302943]">To @{m.recipientUsername || "unknown"}</p>
                            <span className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-bold ${m.read ? "bg-[#E8F7F0] text-[#159B77]" : "bg-[#FFF3E6] text-[#D88732]"}`}>{m.read ? "Read" : "Unread"}</span>
                          </div>
                          <p className="line-clamp-2 text-[11px] leading-[1.7] text-[#8E879C]">{m.message || "Empty message"}</p>
                          <p className="mt-1.5 flex items-center gap-1 text-[9px] text-[#B0A9B9]">
                            <AccessTimeRounded sx={{ fontSize: 12 }} /> {formatTime(m.createdAt)}
                          </p>
                        </div>
                      ))
                    ) : (
                      <p className="px-5 py-10 text-center text-[11px] text-[#9891A5]">No messages received yet.</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EAE6F1] pt-5 pb-2">
          <p className="text-[10px] font-medium text-[#AAA3B5]">
            <span className="font-bold text-[#7957F5]">UNSPKN</span> · Say it without saying who
          </p>
          {admin && (
            <p className="text-[10px] text-[#AAA3B5]">
              {admin.users.length.toLocaleString()} users · {admin.messages.length.toLocaleString()} messages
            </p>
          )}
        </footer>
      </div>
    </main>
  );
}

export default Page;
