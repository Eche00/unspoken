"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { deleteDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { getAdminData } from "@/utils/admin";
import {
  SearchRounded,
  CloseRounded,
  RefreshRounded,
  ForumRounded,
  MarkEmailUnreadRounded,
  FilterAltRounded,
  PersonSearchRounded,
  TextFieldsRounded,
  TravelExploreRounded,
  AccessTimeRounded,
  ContentCopyRounded,
  CheckCircleRounded,
  DeleteOutlineRounded,
  ChevronRightRounded,
  MailOutlineRounded,
  PersonOutlineRounded,
  TuneRounded,
} from "@mui/icons-material";

/* ───────── types ───────── */

interface Msg {
  id: string;
  recipientUid?: string;
  recipientUsername?: string;
  message?: string;
  read?: boolean;
  createdAt?: any;
}

interface UserRec {
  uid: string;
  username?: string;
  photo?: string;
  bio?: string;
}

type SearchMode = "all" | "text" | "user";
type StatusFilter = "all" | "unread" | "read";
type RangeFilter = "all" | "today" | "7d" | "30d";
type SortOrder = "newest" | "oldest" | "longest" | "shortest";

const PAGE_SIZE = 20;

/* ───────── helpers ───────── */

const toMs = (value: any) => {
  if (!value) return 0;
  const date = typeof value.toDate === "function" ? value.toDate() : new Date(value);
  return isNaN(date.getTime()) ? 0 : date.getTime();
};

const formatTime = (value: any) => {
  const ms = toMs(value);
  if (!ms) return "Recently";
  return new Intl.DateTimeFormat("en", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(ms);
};

const timeAgo = (value: any) => {
  const ms = toMs(value);
  if (!ms) return "";
  const s = Math.floor((Date.now() - ms) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 604800) return `${Math.floor(s / 86400)}d ago`;
  return formatTime(value);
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

function Avatar({ user, name, size = 40 }: { user?: UserRec; name?: string; size?: number }) {
  const label = (user?.username || name || "?").charAt(0).toUpperCase();
  return user?.photo ? (
    <img src={user.photo} alt={user.username || "User"} style={{ width: size, height: size }} className="shrink-0 rounded-full border border-[#EEEAF5] object-cover" />
  ) : (
    <div style={{ width: size, height: size }} className="flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#EEE7FF] to-[#DCCEFF] text-xs font-bold text-[#7957F5]">
      {label}
    </div>
  );
}

/* ───────── page ───────── */

export default function MessagesPage() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [users, setUsers] = useState<UserRec[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<SearchMode>("all");
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [status, setStatus] = useState<StatusFilter>("all");
  const [range, setRange] = useState<RangeFilter>("all");
  const [sort, setSort] = useState<SortOrder>("newest");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [showFilters, setShowFilters] = useState(false);

  const [activeId, setActiveId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const result: any = await getAdminData();
      setMessages(result.messages || []);
      setUsers(result.users || []);
    } catch (err: any) {
      setError(err?.message || "Unable to load messages.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // reset paging whenever the result set changes
  useEffect(() => {
    setVisible(PAGE_SIZE);
  }, [query, mode, selectedUid, status, range, sort]);

  // close drawer with Esc
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeDrawer();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* ── derived data ── */

  const usersById = useMemo(() => new Map(users.map((u) => [u.uid, u])), [users]);

  const countsByUid = useMemo(() => {
    const map = new Map<string, { total: number; unread: number }>();
    messages.forEach((m) => {
      if (!m.recipientUid) return;
      const c = map.get(m.recipientUid) || { total: 0, unread: 0 };
      c.total += 1;
      if (!m.read) c.unread += 1;
      map.set(m.recipientUid, c);
    });
    return map;
  }, [messages]);

  const topRecipients = useMemo(
    () =>
      [...countsByUid.entries()]
        .sort((a, b) => b[1].total - a[1].total)
        .slice(0, 6)
        .map(([uid, c]) => ({ uid, ...c, user: usersById.get(uid), name: messages.find((m) => m.recipientUid === uid)?.recipientUsername })),
    [countsByUid, usersById, messages],
  );

  const q = query.trim().toLowerCase();

  const userSuggestions = useMemo(() => {
    if (mode !== "user" || !q) return [];
    return users
      .filter((u) => u.username?.toLowerCase().includes(q))
      .sort((a, b) => (countsByUid.get(b.uid)?.total ?? 0) - (countsByUid.get(a.uid)?.total ?? 0))
      .slice(0, 6);
  }, [mode, q, users, countsByUid]);

  const filtered = useMemo(() => {
    const now = Date.now();
    const cutoff = range === "today" ? new Date().setHours(0, 0, 0, 0) : range === "7d" ? now - 7 * 86400000 : range === "30d" ? now - 30 * 86400000 : 0;

    const list = messages.filter((m) => {
      const text = (m.message || "").toLowerCase();
      const name = (m.recipientUsername || "").toLowerCase();

      if (selectedUid && m.recipientUid !== selectedUid) return false;
      if (q) {
        if (mode === "all" && !text.includes(q) && !name.includes(q)) return false;
        if (mode === "text" && !text.includes(q)) return false;
        if (mode === "user" && !name.includes(q)) return false;
      }
      if (status === "unread" && m.read) return false;
      if (status === "read" && !m.read) return false;
      if (cutoff && toMs(m.createdAt) < cutoff) return false;
      return true;
    });

    return list.sort((a, b) => {
      if (sort === "oldest") return toMs(a.createdAt) - toMs(b.createdAt);
      if (sort === "longest") return (b.message?.length ?? 0) - (a.message?.length ?? 0);
      if (sort === "shortest") return (a.message?.length ?? 0) - (b.message?.length ?? 0);
      return toMs(b.createdAt) - toMs(a.createdAt);
    });
  }, [messages, q, mode, selectedUid, status, range, sort]);

  const unreadTotal = messages.filter((m) => !m.read).length;
  const activeFilterCount = [status !== "all", range !== "all", sort !== "newest", !!selectedUid].filter(Boolean).length;
  const active = messages.find((m) => m.id === activeId) || null;
  const selectedUser = selectedUid ? usersById.get(selectedUid) : undefined;
  const selectedName = selectedUser?.username || messages.find((m) => m.recipientUid === selectedUid)?.recipientUsername;
  const highlightQuery = q && mode !== "user" ? query.trim() : "";

  /* ── actions ── */

  const clearAll = () => {
    setQuery("");
    setSelectedUid(null);
    setStatus("all");
    setRange("all");
    setSort("newest");
  };

  const pickUser = (uid: string) => {
    setSelectedUid(uid);
    setQuery("");
    closeDrawer();
  };

  function closeDrawer() {
    setActiveId(null);
    setConfirmDelete(false);
    setCopied(false);
  }

  const copyMessage = async () => {
    if (!active?.message) return;
    try {
      await navigator.clipboard.writeText(active.message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const removeMessage = async () => {
    if (!active) return;
    try {
      setDeleting(true);
      await deleteDoc(doc(db, "messages", active.id));
      setMessages((prev) => prev.filter((m) => m.id !== active.id));
      closeDrawer();
    } catch (err: any) {
      setError(err?.message || "Couldn't delete this message.");
    } finally {
      setDeleting(false);
    }
  };

  /* ── ui bits ── */

  const modes: { key: SearchMode; label: string; icon: React.ReactNode; placeholder: string }[] = [
    { key: "all", label: "Everything", icon: <TravelExploreRounded sx={{ fontSize: 16 }} />, placeholder: "Search words, names, anything in a message…" },
    { key: "text", label: "Message text", icon: <TextFieldsRounded sx={{ fontSize: 16 }} />, placeholder: "Find messages containing…" },
    { key: "user", label: "By user", icon: <PersonSearchRounded sx={{ fontSize: 16 }} />, placeholder: "Type a username to filter by recipient…" },
  ];

  const statusOptions: { key: StatusFilter; label: string; count: number }[] = [
    { key: "all", label: "All", count: messages.length },
    { key: "unread", label: "Unread", count: unreadTotal },
    { key: "read", label: "Read", count: messages.length - unreadTotal },
  ];

  const selectClass = "rounded-xl border border-[#ECE8F2] bg-white px-3 py-2.5 text-[11px] font-semibold text-[#51476A] outline-none transition focus:border-[#BBA9F5]";

  /* ── render ── */

  if (loading && !messages.length) {
    return (
      <main className="w-full bg-[#F8F7FB] px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
        <div className="mx-auto max-w-[1500px] space-y-5">
          <div className="h-20 animate-pulse rounded-2xl bg-[#EFECF5]" />
          <div className="h-32 animate-pulse rounded-[22px] bg-white" />
          <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-28 animate-pulse rounded-[20px] bg-white" />
              ))}
            </div>
            <div className="h-80 animate-pulse rounded-[22px] bg-white" />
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
              Messages<span className="text-[#7957F5]">.</span>
            </h1>
            <p className="mt-1 text-[13px] text-[#918A9F]">Every anonymous message sent on Unspkn.</p>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-4 rounded-xl border border-[#EAE6F1] bg-white px-4 py-2.5 sm:flex">
              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[#51476A]">
                <ForumRounded sx={{ fontSize: 15 }} className="text-[#3286DC]" /> {messages.length.toLocaleString()}
              </span>
              <span className="h-4 w-px bg-[#EAE6F1]" />
              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[#51476A]">
                <MarkEmailUnreadRounded sx={{ fontSize: 15 }} className="text-[#E69A42]" /> {unreadTotal.toLocaleString()} unread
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
          {/* search mode switch */}
          <div className="mb-3 flex gap-1 overflow-x-auto rounded-xl bg-[#F5F3F9] p-1">
            {modes.map((m) => (
              <button
                key={m.key}
                onClick={() => setMode(m.key)}
                className={`flex flex-1 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-[11px] font-bold transition ${
                  mode === m.key ? "bg-white text-[#7957F5] shadow-[0_2px_8px_rgba(49,29,89,0.08)]" : "text-[#8E879C] hover:text-[#51476A]"
                }`}>
                {m.icon} {m.label}
              </button>
            ))}
          </div>

          {/* search box */}
          <div className="relative">
            <SearchRounded sx={{ fontSize: 20 }} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A9A2B2]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={modes.find((m) => m.key === mode)?.placeholder}
              className="w-full rounded-xl border border-[#ECE8F2] bg-[#FBFAFD] py-3.5 pl-11 pr-24 text-[13px] text-[#302943] outline-none transition placeholder:text-[#B2ACBB] focus:border-[#BBA9F5] focus:bg-white"
            />
            <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1">
              {query && (
                <button onClick={() => setQuery("")} aria-label="Clear search" className="flex h-8 w-8 items-center justify-center rounded-lg text-[#A9A2B2] hover:bg-[#F3F0F8] hover:text-[#51476A]">
                  <CloseRounded sx={{ fontSize: 17 }} />
                </button>
              )}
              <button
                onClick={() => setShowFilters((s) => !s)}
                aria-label="Toggle filters"
                className={`relative flex h-8 w-8 items-center justify-center rounded-lg transition lg:hidden ${showFilters ? "bg-[#F1ECFF] text-[#7957F5]" : "text-[#A9A2B2] hover:bg-[#F3F0F8]"}`}>
                <TuneRounded sx={{ fontSize: 17 }} />
                {activeFilterCount > 0 && <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[#7957F5]" />}
              </button>
            </div>

            {/* user suggestions */}
            {userSuggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full z-20 mt-2 overflow-hidden rounded-2xl border border-[#ECE8F2] bg-white shadow-[0_15px_35px_rgba(49,29,89,0.1)]">
                <p className="border-b border-[#F3F0F6] px-4 py-2.5 text-[10px] font-semibold text-[#A19AAC]">Pick a user to see only their messages</p>
                {userSuggestions.map((u) => {
                  const c = countsByUid.get(u.uid);
                  return (
                    <button key={u.uid} onClick={() => pickUser(u.uid)} className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition hover:bg-[#FAF8FF]">
                      <Avatar user={u} size={32} />
                      <span className="min-w-0 flex-1 truncate text-[12px] font-bold text-[#302943]">
                        @<Highlight text={u.username || ""} query={query.trim()} />
                      </span>
                      <span className="shrink-0 text-[10px] font-semibold text-[#A19AAC]">
                        {c?.total ?? 0} msg{c?.total === 1 ? "" : "s"}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* filter row */}
          <div className={`${showFilters ? "flex" : "hidden"} mt-4 flex-wrap items-center gap-2 lg:flex`}>
            <div className="flex gap-1 rounded-xl border border-[#ECE8F2] p-1">
              {statusOptions.map((s) => (
                <button key={s.key} onClick={() => setStatus(s.key)} className={`rounded-lg px-3 py-1.5 text-[11px] font-bold transition ${status === s.key ? "bg-[#7957F5] text-white" : "text-[#8E879C] hover:bg-[#F5F3F9]"}`}>
                  {s.label} <span className={status === s.key ? "text-white/70" : "text-[#B4ADBF]"}>{s.count}</span>
                </button>
              ))}
            </div>

            <select value={range} onChange={(e) => setRange(e.target.value as RangeFilter)} className={selectClass} aria-label="Date range">
              <option value="all">All time</option>
              <option value="today">Today</option>
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
            </select>

            <select value={sort} onChange={(e) => setSort(e.target.value as SortOrder)} className={selectClass} aria-label="Sort">
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="longest">Longest first</option>
              <option value="shortest">Shortest first</option>
            </select>

            {selectedUid && (
              <span className="flex items-center gap-2 rounded-xl border border-[#D8CDF7] bg-[#F8F5FF] py-1 pl-1 pr-2 text-[11px] font-bold text-[#7957F5]">
                <Avatar user={selectedUser} name={selectedName} size={26} />@{selectedName || "user"}
                <button onClick={() => setSelectedUid(null)} aria-label="Remove user filter" className="text-[#A88BFF] hover:text-[#7957F5]">
                  <CloseRounded sx={{ fontSize: 15 }} />
                </button>
              </span>
            )}

            {(activeFilterCount > 0 || query) && (
              <button onClick={clearAll} className="ml-auto text-[11px] font-bold text-[#918A9F] transition hover:text-[#7957F5]">
                Clear all
              </button>
            )}
          </div>
        </section>

        {/* results + side */}
        <section className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_340px]">
          {/* list */}
          <div>
            <div className="mb-3 flex items-center justify-between px-1">
              <p className="text-[12px] font-semibold text-[#51476A]">
                <FilterAltRounded sx={{ fontSize: 15 }} className="mr-1 text-[#7957F5]" />
                {filtered.length.toLocaleString()} {filtered.length === 1 ? "message" : "messages"}
                {q && <span className="font-medium text-[#A19AAC]"> for “{query.trim()}”</span>}
              </p>
            </div>

            {filtered.length ? (
              <div className="space-y-3">
                {filtered.slice(0, visible).map((m) => {
                  const u = m.recipientUid ? usersById.get(m.recipientUid) : undefined;
                  const isActive = m.id === activeId;
                  return (
                    <button
                      key={m.id}
                      onClick={() => {
                        setActiveId(m.id);
                        setConfirmDelete(false);
                        setCopied(false);
                      }}
                      className={`group flex w-full gap-3.5 rounded-[20px] border bg-white p-4 text-left transition sm:p-5 ${
                        isActive ? "border-[#BBA9F5] shadow-[0_10px_25px_rgba(121,87,245,0.1)]" : "border-[#ECE8F2] hover:border-[#D8CDF7] hover:shadow-[0_10px_25px_rgba(49,29,89,0.05)]"
                      }`}>
                      <div className="relative">
                        <Avatar user={u} name={m.recipientUsername} size={42} />
                        {!m.read && <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-white bg-[#E99A42]" />}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="mb-1.5 flex items-center justify-between gap-2">
                          <p className="truncate text-[12px] font-bold text-[#302943]">To @{mode !== "text" && q ? <Highlight text={m.recipientUsername || "unknown"} query={query.trim()} /> : m.recipientUsername || "unknown"}</p>
                          <span className="shrink-0 text-[10px] font-medium text-[#B0A9B9]">{timeAgo(m.createdAt)}</span>
                        </div>
                        <p className="line-clamp-3 text-[13px] leading-[1.7] text-[#6E6680]">{m.message ? <Highlight text={m.message} query={highlightQuery} /> : <em className="text-[#B4ADBF]">Empty message</em>}</p>
                        <div className="mt-2.5 flex items-center gap-2">
                          <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${m.read ? "bg-[#E8F7F0] text-[#159B77]" : "bg-[#FFF3E6] text-[#D88732]"}`}>{m.read ? "Read" : "Unread"}</span>
                          <span className="text-[10px] text-[#B4ADBF]">{m.message?.length ?? 0} chars</span>
                        </div>
                      </div>

                      <ChevronRightRounded sx={{ fontSize: 20 }} className="hidden self-center text-[#CFC8DA] transition group-hover:translate-x-0.5 group-hover:text-[#7957F5] sm:block" />
                    </button>
                  );
                })}

                {visible < filtered.length && (
                  <button onClick={() => setVisible((v) => v + PAGE_SIZE)} className="w-full rounded-xl border border-[#EAE6F1] bg-white py-3.5 text-[12px] font-bold text-[#7957F5] transition hover:border-[#D5C7FA] hover:bg-[#FAF8FF]">
                    Show more ({(filtered.length - visible).toLocaleString()} left)
                  </button>
                )}
              </div>
            ) : (
              <div className="rounded-[22px] border border-dashed border-[#DDD6EA] bg-white px-6 py-16 text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F1ECFF] text-[#7957F5]">
                  <SearchRounded />
                </div>
                <p className="text-[13px] font-bold text-[#302943]">No messages match</p>
                <p className="mt-1 text-[12px] text-[#918A9F]">Try another word, a different search mode or fewer filters.</p>
                {(activeFilterCount > 0 || query) && (
                  <button onClick={clearAll} className="mt-4 rounded-xl bg-[#7957F5] px-4 py-2.5 text-[11px] font-bold text-white hover:bg-[#6845E5]">
                    Clear search and filters
                  </button>
                )}
              </div>
            )}
          </div>

          {/* side: top recipients */}
          <aside className="space-y-5 lg:sticky lg:top-6 lg:self-start">
            <div className="overflow-hidden rounded-[22px] border border-[#ECE8F2] bg-white">
              <div className="border-b border-[#F1EEF5] px-5 py-4">
                <h3 className="text-[14px] font-bold text-[#241B35]">Most messaged</h3>
                <p className="mt-0.5 text-[11px] text-[#A19AAC]">Tap a user to filter their inbox</p>
              </div>
              <div className="divide-y divide-[#F3F0F6]">
                {topRecipients.length ? (
                  topRecipients.map((r, i) => (
                    <button
                      key={r.uid}
                      onClick={() => (selectedUid === r.uid ? setSelectedUid(null) : pickUser(r.uid))}
                      className={`flex w-full items-center gap-3 px-5 py-3 text-left transition ${selectedUid === r.uid ? "bg-[#F8F5FF]" : "hover:bg-[#FCFBFE]"}`}>
                      <span className="w-4 text-[11px] font-bold text-[#C4BCD1]">{i + 1}</span>
                      <Avatar user={r.user} name={r.name} size={34} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12px] font-bold text-[#302943]">@{r.user?.username || r.name || "unknown"}</p>
                        <p className="text-[10px] text-[#A19AAC]">{r.unread} unread</p>
                      </div>
                      <span className="rounded-lg bg-[#F1ECFF] px-2 py-1 text-[11px] font-bold text-[#7957F5]">{r.total}</span>
                    </button>
                  ))
                ) : (
                  <p className="px-5 py-10 text-center text-[11px] text-[#9891A5]">No messages yet.</p>
                )}
              </div>
            </div>

            <div className="relative overflow-hidden rounded-[22px] bg-[#24134D] p-5 text-white">
              <div className="pointer-events-none absolute -right-14 -top-20 h-44 w-44 rounded-full border border-white/[0.08]" />
              <p className="relative text-[11px] font-semibold text-[#C5B9DF]">Read rate</p>
              <p className="relative mt-1 text-[30px] font-bold tracking-[-1.5px]">{messages.length ? Math.round(((messages.length - unreadTotal) / messages.length) * 100) : 0}%</p>
              <p className="relative text-[11px] text-[#C5B9DF]">of all messages have been opened by their recipient</p>
            </div>
          </aside>
        </section>
      </div>

      {/* ───────── detail drawer ───────── */}
      {active && (
        <div className="fixed inset-0 z-50 flex items-end justify-end bg-[#1A1030]/40 backdrop-blur-[2px] sm:items-stretch " onClick={closeDrawer}>
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88vh] w-full flex-col overflow-hidden rounded-t-[26px] bg-white shadow-2xl sm:max-h-none sm:w-[440px] sm:rounded-none sm:rounded-l-[26px] sm:pb-0 pb-25">
            {/* drawer head */}
            <div className="relative overflow-hidden bg-[#24134D] p-6 text-white">
              <div className="pointer-events-none absolute -right-16 -top-24 h-56 w-56 rounded-full border border-white/[0.08]" />
              <div className="relative flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar user={active.recipientUid ? usersById.get(active.recipientUid) : undefined} name={active.recipientUsername} size={46} />
                  <div>
                    <p className="text-[11px] text-[#C5B9DF]">Sent to</p>
                    <p className="text-[16px] font-bold">@{active.recipientUsername || "unknown"}</p>
                  </div>
                </div>
                <button onClick={closeDrawer} aria-label="Close" className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20">
                  <CloseRounded sx={{ fontSize: 18 }} />
                </button>
              </div>
              <div className="relative mt-4 flex flex-wrap items-center gap-2 text-[10px] font-semibold">
                <span className={`rounded-full px-2.5 py-1 ${active.read ? "bg-[#31C48D]/20 text-[#7EE2B8]" : "bg-[#E99A42]/20 text-[#F7C68A]"}`}>{active.read ? "Read by recipient" : "Not opened yet"}</span>
                <span className="flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[#D8CBFF]">
                  <AccessTimeRounded sx={{ fontSize: 12 }} /> {formatTime(active.createdAt)}
                </span>
              </div>
            </div>

            {/* message body */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="flex gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F1ECFF] text-[#7957F5]">
                  <MailOutlineRounded sx={{ fontSize: 18 }} />
                </div>
                <p className="whitespace-pre-wrap break-words pt-1.5 text-[15px] leading-[1.75] text-[#302943]">{active.message ? <Highlight text={active.message} query={highlightQuery} /> : <em className="text-[#B4ADBF]">Empty message</em>}</p>
              </div>
              <p className="mt-5 text-[11px] text-[#B4ADBF]">{active.message?.length ?? 0} characters · anonymous sender</p>

              {active.recipientUid && (
                <button
                  onClick={() => pickUser(active.recipientUid!)}
                  className="mt-6 flex w-full items-center justify-between rounded-xl border border-[#EAE6F1] px-4 py-3 text-[12px] font-bold text-[#7957F5] transition hover:border-[#D5C7FA] hover:bg-[#FAF8FF]">
                  <span className="flex items-center gap-2">
                    <PersonOutlineRounded sx={{ fontSize: 17 }} />
                    All messages to @{active.recipientUsername}
                  </span>
                  <span className="rounded-lg bg-[#F1ECFF] px-2 py-0.5 text-[11px]">{countsByUid.get(active.recipientUid)?.total ?? 0}</span>
                </button>
              )}
            </div>

            {/* drawer actions */}
            <div className="border-t border-[#F1EEF5] p-4">
              {confirmDelete ? (
                <div className="rounded-xl bg-[#FFF5F5] p-3">
                  <p className="text-[12px] font-semibold text-[#8A2D2D]">Delete this message for good? The recipient will lose it too.</p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button onClick={() => setConfirmDelete(false)} className="rounded-lg border border-[#EAE6F1] bg-white py-2.5 text-[12px] font-bold text-[#51476A]">
                      Keep it
                    </button>
                    <button onClick={removeMessage} disabled={deleting} className="rounded-lg bg-red-500 py-2.5 text-[12px] font-bold text-white hover:bg-red-600 disabled:opacity-60">
                      {deleting ? "Deleting…" : "Delete"}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={copyMessage}
                    className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-[12px] font-bold transition ${
                      copied ? "border-[#BFE9D6] bg-[#E8F7F0] text-[#159B77]" : "border-[#EAE6F1] text-[#51476A] hover:border-[#D8CCFA] hover:text-[#7957F5]"
                    }`}>
                    {copied ? <CheckCircleRounded sx={{ fontSize: 16 }} /> : <ContentCopyRounded sx={{ fontSize: 15 }} />}
                    {copied ? "Copied" : "Copy text"}
                  </button>
                  <button onClick={() => setConfirmDelete(true)} className="flex items-center justify-center gap-2 rounded-xl border border-[#F5D5D5] py-3 text-[12px] font-bold text-red-500 transition hover:bg-[#FFF5F5]">
                    <DeleteOutlineRounded sx={{ fontSize: 17 }} /> Delete
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
