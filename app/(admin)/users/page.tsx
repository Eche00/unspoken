"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getAdminData } from "@/utils/admin";
import {
  SearchRounded,
  CloseRounded,
  RefreshRounded,
  PeopleAltRounded,
  ForumRounded,
  GridViewRounded,
  ViewListRounded,
  TuneRounded,
  AccessTimeRounded,
  ContentCopyRounded,
  CheckCircleRounded,
  OpenInNewRounded,
  ChevronRightRounded,
  MailOutlineRounded,
  PersonOffRounded,
} from "@mui/icons-material";

/* ───────── types ───────── */

interface UserRec {
  uid: string;
  username?: string;
  bio?: string;
  photo?: string;
  createdAt?: any;
}

interface Msg {
  id: string;
  recipientUid?: string;
  message?: string;
  read?: boolean;
  createdAt?: any;
}

type Filter = "all" | "messaged" | "silent" | "photo" | "nophoto" | "bio";
type SortOrder = "newest" | "oldest" | "most" | "unread" | "az";
type RangeFilter = "all" | "today" | "7d" | "30d";

const PAGE_SIZE = 24;
const PROFILE_BASE = "https://unspoken-7omc.vercel.app/u/";

/* ───────── helpers ───────── */

const toMs = (value: any) => {
  if (!value) return 0;
  const date = typeof value.toDate === "function" ? value.toDate() : new Date(value);
  return isNaN(date.getTime()) ? 0 : date.getTime();
};

const formatDate = (value: any) => {
  const ms = toMs(value);
  return ms ? new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" }).format(ms) : "Unknown";
};

const timeAgo = (value: any) => {
  const ms = toMs(value);
  if (!ms) return "";
  const s = Math.floor((Date.now() - ms) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 604800) return `${Math.floor(s / 86400)}d ago`;
  return formatDate(value);
};

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function Highlight({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>;
  const parts = text.split(new RegExp(`(${escapeRegex(query)})`, "gi"));
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === query.toLowerCase() ? (
          <mark key={i} className="rounded bg-[#FFE9B8] px-0.5 text-[#5A3A0C]">
            {part}
          </mark>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        ),
      )}
    </>
  );
}

function Avatar({ user, size = 44, rounded = "rounded-full" }: { user?: UserRec; size?: number; rounded?: string }) {
  return user?.photo ? (
    <img src={user.photo} alt={user.username || "User"} style={{ width: size, height: size }} className={`shrink-0 border border-[#EEEAF5] object-cover ${rounded}`} />
  ) : (
    <div style={{ width: size, height: size }} className={`flex shrink-0 items-center justify-center bg-gradient-to-br from-[#EEE7FF] to-[#DCCEFF] font-bold text-[#7957F5] ${rounded}`}>
      <span style={{ fontSize: Math.max(12, size * 0.36) }}>{user?.username?.charAt(0).toUpperCase() || "?"}</span>
    </div>
  );
}

/* ───────── page ───────── */

export default function UsersPage() {
  const [users, setUsers] = useState<UserRec[]>([]);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [range, setRange] = useState<RangeFilter>("all");
  const [sort, setSort] = useState<SortOrder>("newest");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [showFilters, setShowFilters] = useState(false);

  const [activeUid, setActiveUid] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const result: any = await getAdminData();
      setUsers(result.users || []);
      setMessages(result.messages || []);
    } catch (err: any) {
      setError(err?.message || "Unable to load users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    setVisible(PAGE_SIZE);
  }, [query, filter, range, sort]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setActiveUid(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* ── derived ── */

  const stats = useMemo(() => {
    const map = new Map<string, { total: number; unread: number; last: number }>();
    messages.forEach((m) => {
      if (!m.recipientUid) return;
      const s = map.get(m.recipientUid) || { total: 0, unread: 0, last: 0 };
      s.total += 1;
      if (!m.read) s.unread += 1;
      s.last = Math.max(s.last, toMs(m.createdAt));
      map.set(m.recipientUid, s);
    });
    return map;
  }, [messages]);

  const statFor = (uid: string) => stats.get(uid) || { total: 0, unread: 0, last: 0 };

  const counts = useMemo(
    () => ({
      all: users.length,
      messaged: users.filter((u) => statFor(u.uid).total > 0).length,
      silent: users.filter((u) => statFor(u.uid).total === 0).length,
      photo: users.filter((u) => u.photo).length,
      nophoto: users.filter((u) => !u.photo).length,
      bio: users.filter((u) => u.bio?.trim()).length,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [users, stats],
  );

  const q = query.trim().toLowerCase();

  const filtered = useMemo(() => {
    const now = Date.now();
    const cutoff = range === "today" ? new Date().setHours(0, 0, 0, 0) : range === "7d" ? now - 7 * 86400000 : range === "30d" ? now - 30 * 86400000 : 0;

    const list = users.filter((u) => {
      const s = statFor(u.uid);
      if (q && !(u.username || "").toLowerCase().includes(q) && !(u.bio || "").toLowerCase().includes(q)) return false;
      if (filter === "messaged" && s.total === 0) return false;
      if (filter === "silent" && s.total > 0) return false;
      if (filter === "photo" && !u.photo) return false;
      if (filter === "nophoto" && u.photo) return false;
      if (filter === "bio" && !u.bio?.trim()) return false;
      if (cutoff && toMs(u.createdAt) < cutoff) return false;
      return true;
    });

    return list.sort((a, b) => {
      if (sort === "oldest") return toMs(a.createdAt) - toMs(b.createdAt);
      if (sort === "most") return statFor(b.uid).total - statFor(a.uid).total;
      if (sort === "unread") return statFor(b.uid).unread - statFor(a.uid).unread;
      if (sort === "az") return (a.username || "").localeCompare(b.username || "");
      return toMs(b.createdAt) - toMs(a.createdAt);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [users, stats, q, filter, range, sort]);

  const active = users.find((u) => u.uid === activeUid) || null;
  const activeStats = active ? statFor(active.uid) : null;
  const activeMessages = useMemo(
    () =>
      activeUid
        ? messages
            .filter((m) => m.recipientUid === activeUid)
            .sort((a, b) => toMs(b.createdAt) - toMs(a.createdAt))
            .slice(0, 5)
        : [],
    [activeUid, messages],
  );
  const activeLink = active?.username ? `${PROFILE_BASE}${encodeURIComponent(active.username)}` : "";

  const joinedThisWeek = users.filter((u) => toMs(u.createdAt) > Date.now() - 7 * 86400000).length;
  const nonDefaultCount = [filter !== "all", range !== "all", sort !== "newest"].filter(Boolean).length;

  const clearAll = () => {
    setQuery("");
    setFilter("all");
    setRange("all");
    setSort("newest");
  };

  const openUser = (uid: string) => {
    setActiveUid(uid);
    setCopied(false);
  };

  const copyLink = async () => {
    if (!activeLink) return;
    try {
      await navigator.clipboard.writeText(activeLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  /* ── ui bits ── */

  const filterChips: { key: Filter; label: string }[] = [
    { key: "all", label: "Everyone" },
    { key: "messaged", label: "Has messages" },
    { key: "silent", label: "No messages yet" },
    { key: "photo", label: "Has photo" },
    { key: "nophoto", label: "No photo" },
    { key: "bio", label: "Has bio" },
  ];

  const selectClass = "rounded-xl border border-[#ECE8F2] bg-white px-3 py-2.5 text-[11px] font-semibold text-[#51476A] outline-none transition focus:border-[#BBA9F5]";

  /* ── render ── */

  if (loading && !users.length) {
    return (
      <main className="w-full bg-[#F8F7FB] px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
        <div className="mx-auto max-w-[1500px] space-y-5">
          <div className="h-20 animate-pulse rounded-2xl bg-[#EFECF5]" />
          <div className="h-28 animate-pulse rounded-[22px] bg-white" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-48 animate-pulse rounded-[20px] bg-white" />
            ))}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="w-full bg-[#F8F7FB] px-4 py-6 text-[#211B35] antialiased sm:px-7 sm:py-8 lg:px-10 pb-25">
      <div className="mx-auto max-w-[1500px]">
        {/* heading */}
        <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[27px] font-bold tracking-[-1px] sm:text-[32px]">
              Users<span className="text-[#7957F5]">.</span>
            </h1>
            <p className="mt-1 text-[13px] text-[#918A9F]">Everyone who has claimed an Unspkn link.</p>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-4 rounded-xl border border-[#EAE6F1] bg-white px-4 py-2.5 sm:flex">
              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[#51476A]">
                <PeopleAltRounded sx={{ fontSize: 15 }} className="text-[#7957F5]" /> {users.length.toLocaleString()}
              </span>
              <span className="h-4 w-px bg-[#EAE6F1]" />
              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[#51476A]">
                <AccessTimeRounded sx={{ fontSize: 15 }} className="text-[#159B77]" /> +{joinedThisWeek} this week
              </span>
            </div>
            <button
              onClick={fetchData}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl border border-[#EAE6F1] bg-white px-4 py-2.5 text-xs font-bold text-[#51476A] transition hover:border-[#D8CCFA] hover:text-[#7957F5] disabled:opacity-50">
              <RefreshRounded sx={{ fontSize: 17 }} className={loading ? "animate-spin" : ""} /> Refresh
            </button>
          </div>
        </header>

        {error && (
          <div role="alert" className="mb-5 flex items-center justify-between gap-3 rounded-xl bg-[#FFF0F0] px-4 py-3">
            <p className="text-[12px] font-semibold text-red-600">{error}</p>
            <button onClick={() => setError("")} className="text-red-500 hover:text-red-700" aria-label="Dismiss">
              <CloseRounded sx={{ fontSize: 18 }} />
            </button>
          </div>
        )}

        {/* search + filters */}
        <section className="mb-6 rounded-[22px] border border-[#ECE8F2] bg-white p-4 sm:p-5">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <SearchRounded sx={{ fontSize: 20 }} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A9A2B2]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by username or bio…"
                className="w-full rounded-xl border border-[#ECE8F2] bg-[#FBFAFD] py-3.5 pl-11 pr-11 text-[13px] text-[#302943] outline-none transition placeholder:text-[#B2ACBB] focus:border-[#BBA9F5] focus:bg-white"
              />
              {query && (
                <button onClick={() => setQuery("")} aria-label="Clear search" className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#A9A2B2] hover:bg-[#F3F0F8] hover:text-[#51476A]">
                  <CloseRounded sx={{ fontSize: 17 }} />
                </button>
              )}
            </div>

            <div className="hidden gap-1 rounded-xl border border-[#ECE8F2] p-1 sm:flex">
              {(["grid", "list"] as const).map((v) => (
                <button key={v} onClick={() => setView(v)} aria-label={`${v} view`} className={`flex w-10 items-center justify-center rounded-lg transition ${view === v ? "bg-[#F1ECFF] text-[#7957F5]" : "text-[#A9A2B2] hover:text-[#51476A]"}`}>
                  {v === "grid" ? <GridViewRounded sx={{ fontSize: 18 }} /> : <ViewListRounded sx={{ fontSize: 19 }} />}
                </button>
              ))}
            </div>

            <button
              onClick={() => setShowFilters((s) => !s)}
              aria-label="Toggle filters"
              className={`relative flex w-12 items-center justify-center rounded-xl border transition lg:hidden ${showFilters ? "border-[#D8CDF7] bg-[#F1ECFF] text-[#7957F5]" : "border-[#ECE8F2] text-[#A9A2B2]"}`}>
              <TuneRounded sx={{ fontSize: 19 }} />
              {nonDefaultCount > 0 && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#7957F5]" />}
            </button>
          </div>

          <div className={`${showFilters ? "flex" : "hidden"} mt-4 flex-col gap-3 lg:flex lg:flex-row lg:items-center`}>
            <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 lg:flex-wrap lg:pb-0">
              {filterChips.map((c) => (
                <button
                  key={c.key}
                  onClick={() => setFilter(c.key)}
                  className={`shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-[11px] font-bold transition ${
                    filter === c.key ? "border-[#7957F5] bg-[#7957F5] text-white" : "border-[#ECE8F2] text-[#8E879C] hover:border-[#D8CDF7] hover:text-[#51476A]"
                  }`}>
                  {c.label} <span className={filter === c.key ? "text-white/70" : "text-[#B4ADBF]"}>{counts[c.key]}</span>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 lg:ml-auto">
              <select value={range} onChange={(e) => setRange(e.target.value as RangeFilter)} className={selectClass} aria-label="Joined">
                <option value="all">Joined any time</option>
                <option value="today">Joined today</option>
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
              </select>
              <select value={sort} onChange={(e) => setSort(e.target.value as SortOrder)} className={selectClass} aria-label="Sort">
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="most">Most messages</option>
                <option value="unread">Most unread</option>
                <option value="az">A → Z</option>
              </select>
              {(nonDefaultCount > 0 || query) && (
                <button onClick={clearAll} className="px-1 text-[11px] font-bold text-[#918A9F] transition hover:text-[#7957F5]">
                  Clear all
                </button>
              )}
            </div>
          </div>
        </section>

        {/* result count */}
        <p className="mb-3 px-1 text-[12px] font-semibold text-[#51476A]">
          {filtered.length.toLocaleString()} {filtered.length === 1 ? "user" : "users"}
          {q && <span className="font-medium text-[#A19AAC]"> for “{query.trim()}”</span>}
        </p>

        {/* results */}
        {filtered.length ? (
          <>
            {view === "grid" ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {filtered.slice(0, visible).map((u) => {
                  const s = statFor(u.uid);
                  return (
                    <button
                      key={u.uid}
                      onClick={() => openUser(u.uid)}
                      className={`group flex flex-col rounded-[20px] border bg-white p-5 text-left transition hover:-translate-y-0.5 hover:shadow-[0_15px_35px_rgba(49,29,89,0.07)] ${
                        activeUid === u.uid ? "border-[#BBA9F5]" : "border-[#ECE8F2] hover:border-[#D8CDF7]"
                      }`}>
                      <div className="flex items-start justify-between">
                        <Avatar user={u} size={52} rounded="rounded-[16px]" />
                        {s.unread > 0 && <span className="rounded-full bg-[#FFF3E6] px-2 py-0.5 text-[9px] font-bold text-[#D88732]">{s.unread} unread</span>}
                      </div>
                      <p className="mt-4 truncate text-[14px] font-bold text-[#302943]">
                        @<Highlight text={u.username || "unknown"} query={query.trim()} />
                      </p>
                      <p className="mt-1 line-clamp-2 min-h-[34px] text-[11px] leading-[1.55] text-[#918A9F]">{u.bio?.trim() ? <Highlight text={u.bio} query={query.trim()} /> : <span className="text-[#C4BCD1]">No bio added yet</span>}</p>
                      <div className="mt-4 flex items-center justify-between border-t border-[#F3F0F6] pt-3.5">
                        <span className="flex items-center gap-1.5 text-[11px] font-bold text-[#51476A]">
                          <ForumRounded sx={{ fontSize: 14 }} className="text-[#3286DC]" /> {s.total}
                        </span>
                        <span className="text-[10px] font-medium text-[#B0A9B9]">Joined {formatDate(u.createdAt)}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="overflow-hidden rounded-[22px] border border-[#ECE8F2] bg-white">
                <div className="hidden grid-cols-[1fr_110px_110px_130px_24px] gap-4 border-b border-[#F1EEF5] px-5 py-3 text-[10px] font-semibold text-[#A19AAC] md:grid">
                  <span>User</span>
                  <span>Messages</span>
                  <span>Unread</span>
                  <span>Joined</span>
                  <span />
                </div>
                <div className="divide-y divide-[#F3F0F6]">
                  {filtered.slice(0, visible).map((u) => {
                    const s = statFor(u.uid);
                    return (
                      <button
                        key={u.uid}
                        onClick={() => openUser(u.uid)}
                        className={`group grid w-full grid-cols-[1fr_auto] items-center gap-4 px-5 py-3.5 text-left transition md:grid-cols-[1fr_110px_110px_130px_24px] ${activeUid === u.uid ? "bg-[#F8F5FF]" : "hover:bg-[#FCFBFE]"}`}>
                        <div className="flex min-w-0 items-center gap-3">
                          <Avatar user={u} size={40} />
                          <div className="min-w-0">
                            <p className="truncate text-[12px] font-bold text-[#302943]">
                              @<Highlight text={u.username || "unknown"} query={query.trim()} />
                            </p>
                            <p className="truncate text-[10px] text-[#A19AAC]">{u.bio?.trim() || "No bio added yet"}</p>
                          </div>
                        </div>
                        <span className="text-[12px] font-bold text-[#51476A] md:block">
                          {s.total}
                          <span className="font-medium text-[#A19AAC] md:hidden"> msgs</span>
                        </span>
                        <span className="hidden text-[12px] font-bold text-[#D88732] md:block">{s.unread || <span className="text-[#C4BCD1]">0</span>}</span>
                        <span className="hidden text-[11px] text-[#8D859B] md:block">{formatDate(u.createdAt)}</span>
                        <ChevronRightRounded sx={{ fontSize: 19 }} className="hidden text-[#CFC8DA] transition group-hover:text-[#7957F5] md:block" />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {visible < filtered.length && (
              <button onClick={() => setVisible((v) => v + PAGE_SIZE)} className="mt-4 w-full rounded-xl border border-[#EAE6F1] bg-white py-3.5 text-[12px] font-bold text-[#7957F5] transition hover:border-[#D5C7FA] hover:bg-[#FAF8FF]">
                Show more ({(filtered.length - visible).toLocaleString()} left)
              </button>
            )}
          </>
        ) : (
          <div className="rounded-[22px] border border-dashed border-[#DDD6EA] bg-white px-6 py-16 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F1ECFF] text-[#7957F5]">
              <PersonOffRounded />
            </div>
            <p className="text-[13px] font-bold text-[#302943]">No users match</p>
            <p className="mt-1 text-[12px] text-[#918A9F]">Try another name or loosen the filters.</p>
            {(nonDefaultCount > 0 || query) && (
              <button onClick={clearAll} className="mt-4 rounded-xl bg-[#7957F5] px-4 py-2.5 text-[11px] font-bold text-white hover:bg-[#6845E5]">
                Clear search and filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* ───────── profile drawer ───────── */}
      {active && activeStats && (
        <div className="fixed inset-0 z-50 flex items-end justify-end bg-[#1A1030]/40 backdrop-blur-[2px] sm:items-stretch" onClick={() => setActiveUid(null)}>
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full flex-col overflow-hidden rounded-t-[26px] bg-white shadow-2xl sm:max-h-none sm:w-[440px] sm:rounded-none sm:rounded-l-[26px] sm:pb-0 pb-25">
            {/* head */}
            <div className="relative overflow-hidden bg-[#24134D] p-6 text-white">
              <div className="pointer-events-none absolute -right-16 -top-24 h-56 w-56 rounded-full border border-white/[0.08]" />
              <div className="pointer-events-none absolute -bottom-20 left-10 h-40 w-40 rounded-full bg-[#7957F5]/25 blur-[60px]" />
              <button onClick={() => setActiveUid(null)} aria-label="Close" className="absolute right-5 top-5 z-10 flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20">
                <CloseRounded sx={{ fontSize: 18 }} />
              </button>
              <div className="relative">
                <Avatar user={active} size={76} rounded="rounded-[22px]" />
                <p className="mt-4 text-[20px] font-bold tracking-[-0.5px]">@{active.username || "unknown"}</p>
                <p className="mt-1 text-[12px] leading-5 text-[#C5B9DF]">{active.bio?.trim() || "No bio added yet"}</p>
                <p className="mt-3 flex items-center gap-1 text-[10px] font-semibold text-[#BFA9FF]">
                  <AccessTimeRounded sx={{ fontSize: 12 }} /> Joined {formatDate(active.createdAt)}
                </p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {/* numbers */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className="rounded-2xl bg-[#F1ECFF] p-3">
                  <p className="text-[10px] font-semibold text-[#8E81A9]">Messages</p>
                  <p className="mt-1 text-[20px] font-bold text-[#352653]">{activeStats.total}</p>
                </div>
                <div className="rounded-2xl bg-[#FFF8EF] p-3">
                  <p className="text-[10px] font-semibold text-[#AA895F]">Unread</p>
                  <p className="mt-1 text-[20px] font-bold text-[#714A20]">{activeStats.unread}</p>
                </div>
                <div className="rounded-2xl bg-[#EAF8F2] p-3">
                  <p className="text-[10px] font-semibold text-[#5C9A84]">Read rate</p>
                  <p className="mt-1 text-[20px] font-bold text-[#145C47]">{activeStats.total ? Math.round(((activeStats.total - activeStats.unread) / activeStats.total) * 100) : 0}%</p>
                </div>
              </div>

              {/* profile link */}
              {activeLink && (
                <div className="mt-5 flex items-center gap-2 rounded-xl border border-[#ECE8F2] bg-[#FBFAFD] p-2 pl-3">
                  <p className="min-w-0 flex-1 truncate text-[11px] font-semibold text-[#51476A]">{activeLink.replace(/^https?:\/\//, "")}</p>
                  <button
                    onClick={copyLink}
                    aria-label="Copy profile link"
                    className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${copied ? "bg-[#E8F7F0] text-[#159B77]" : "text-[#A9A2B2] hover:bg-[#F1ECFF] hover:text-[#7957F5]"}`}>
                    {copied ? <CheckCircleRounded sx={{ fontSize: 16 }} /> : <ContentCopyRounded sx={{ fontSize: 15 }} />}
                  </button>
                  <a href={activeLink} target="_blank" rel="noopener noreferrer" aria-label="Open profile" className="flex h-8 w-8 items-center justify-center rounded-lg text-[#A9A2B2] hover:bg-[#F1ECFF] hover:text-[#7957F5]">
                    <OpenInNewRounded sx={{ fontSize: 16 }} />
                  </a>
                </div>
              )}

              {/* recent messages */}
              <div className="mt-6">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-[13px] font-bold text-[#241B35]">Recent messages</h3>
                  {activeStats.last > 0 && <span className="text-[10px] text-[#A19AAC]">Last {timeAgo(activeStats.last)}</span>}
                </div>
                {activeMessages.length ? (
                  <div className="space-y-2.5">
                    {activeMessages.map((m) => (
                      <div key={m.id} className="rounded-2xl border border-[#F1EEF5] p-3.5">
                        <p className="line-clamp-3 text-[12px] leading-[1.65] text-[#51476A]">{m.message || "Empty message"}</p>
                        <div className="mt-2 flex items-center justify-between">
                          <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${m.read ? "bg-[#E8F7F0] text-[#159B77]" : "bg-[#FFF3E6] text-[#D88732]"}`}>{m.read ? "Read" : "Unread"}</span>
                          <span className="text-[10px] text-[#B0A9B9]">{timeAgo(m.createdAt)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl bg-[#FBFAFD] px-4 py-8 text-center">
                    <MailOutlineRounded className="text-[#D5CDE1]" />
                    <p className="mt-1 text-[11px] text-[#9891A5]">No one has messaged @{active.username} yet.</p>
                  </div>
                )}
              </div>
            </div>

            {activeStats.total > 0 && (
              <div className="border-t border-[#F1EEF5] p-4">
                <p className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#7957F5] py-3.5 text-[12px] font-bold text-white shadow-[0_5px_15px_rgba(121,87,245,0.2)] transition hover:bg-[#6845E5]">
                  <ForumRounded sx={{ fontSize: 16 }} /> {activeStats.total} messages
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
