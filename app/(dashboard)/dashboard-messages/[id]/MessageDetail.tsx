"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import { deleteDoc, doc, getDoc, Timestamp, updateDoc } from "firebase/firestore";
import { ContentCopy, Check, ShareOutlined, LockOutlined, Delete } from "@mui/icons-material";
import { auth, db } from "@/lib/firebase";

type Status = "loading" | "ready" | "not-found";
type DetailMessage = { id: string; text: string; createdAt: Date | null };

export default function MessageDetail() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;

  const [status, setStatus] = useState<Status>("loading");
  const [message, setMessage] = useState<DetailMessage | null>(null);
  const [copied, setCopied] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!id) {
      setStatus("not-found");
      return;
    }

    let cancelled = false;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        // not signed in: send them to login (change the path to yours)
        router.replace("/login");
        return;
      }

      try {
        const ref = doc(db, "messages", id);
        const snap = await getDoc(ref);
        if (cancelled) return;

        // extra guard on top of the security rules
        if (!snap.exists() || snap.data().recipientUid !== user.uid) {
          setStatus("not-found");
          return;
        }

        const data = snap.data();
        setMessage({ id: snap.id, text: data.message ?? "", createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : null });
        setStatus("ready");

        if (!data.read) {
          updateDoc(ref, { read: true }).catch((err) => console.error("Failed to mark as read:", err));
        }
      } catch (err) {
        // permission-denied (someone else's message or missing doc) lands here too
        console.error("Failed to load message:", err);
        if (!cancelled) setStatus("not-found");
      }
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [id, router]);

  const copyMessage = async () => {
    if (!message) return;
    try {
      await navigator.clipboard.writeText(message.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const shareMessage = async () => {
    if (!message) return;

    if (navigator.share) {
      try {
        await navigator.share({ title: "An anonymous message", text: `"${message.text}"\n\nSent anonymously through Unspkn.` });
      } catch {
        // sharing cancelled
      }
    } else {
      await copyMessage();
    }
  };

  const deleteMessage = async () => {
    if (!message || deleting) return;
    if (!window.confirm("Delete this message? This can't be undone.")) return;

    setDeleting(true);
    try {
      await deleteDoc(doc(db, "messages", message.id));
      router.replace("/dashboard-messages");
    } catch (err) {
      console.error("Failed to delete message:", err);
      setDeleting(false);
    }
  };

  return (
    <main className="w-full px-4 pt-20 font-[Inter,sans-serif] text-[#F8F7FC] antialiased">
      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap");

        h1,
        h2,
        h3 {
          font-family: "Plus Jakarta Sans", sans-serif;
        }

        button:focus-visible,
        a:focus-visible {
          outline: 2px solid #7957f5;
          outline-offset: 3px;
        }
      `}</style>

      <div className="mx-auto max-w-3xl">
        {status === "loading" ? (
          <div className="space-y-4" aria-busy="true">
            <div className="h-56 animate-pulse rounded-[24px] bg-white/[0.06]" />
            <div className="mx-auto h-12 w-32 animate-pulse rounded-xl bg-white/[0.06]" />
          </div>
        ) : status === "not-found" || !message ? (
          <div className="flex min-h-[55vh] flex-col items-center justify-center text-center">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/[0.06] text-[#C7B7FF]">
              <LockOutlined sx={{ fontSize: 30 }} />
            </div>
            <h1 className="text-2xl font-bold text-white">Message not found</h1>
            <p className="mt-2 max-w-sm text-sm leading-6 text-[#A49BBE]">This message may have been deleted or may no longer be available.</p>
            <Link href="/dashboard-messages" className="mt-6 rounded-xl bg-[#7957F5] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#6845E8]">
              Return to inbox
            </Link>
          </div>
        ) : (
          <>
            {/* screenshot-ready message */}
            <section className="relative overflow-hidden rounded-[24px] border border-[#A995FF]/20 bg-gradient-to-br from-[#251B48] via-[#30205C] to-[#4B2B91] px-5 py-7 shadow-2xl shadow-black/20 sm:px-9 sm:py-9">
              <div className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-[#956BFF]/15 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-20 -left-20 h-48 w-48 rounded-full bg-[#7957F5]/20 blur-3xl" />

              <div className="relative z-10">
                <div className="flex items-center justify-center">
                  <img src="/logolight.png" alt="Unspkn" className="h-8 w-auto object-contain" />
                </div>

                <div className="mx-auto mt-7 max-w-xl text-center">
                  <div className="mb-5 flex items-center justify-center gap-3">
                    <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#A78BFA]" />
                    <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#A78BFA]" />
                  </div>

                  <div className="relative">
                    <span className="absolute -left-2 -top-5 font-serif text-[64px] leading-none text-[#A78BFA]/50">“</span>
                    <h2 className="break-words px-3 text-xl font-medium leading-relaxed tracking-[-0.03em] text-white sm:text-2xl">{message.text}</h2>
                    <span className="absolute -bottom-7 -right-2 font-serif text-[64px] leading-none text-[#A78BFA]/50">”</span>
                  </div>
                </div>
              </div>
            </section>

            {message.createdAt && (
              <p className="mt-4 text-center text-xs text-[#A99FBE]">
                Received {message.createdAt.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })} at {message.createdAt.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
              </p>
            )}

            {/* actions */}
            <div className="mt-7 flex items-center justify-center gap-3">
              <button
                onClick={copyMessage}
                aria-label={copied ? "Copied" : "Copy message"}
                className="flex w-fit items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10">
                {copied ? <Check fontSize="small" /> : <ContentCopy fontSize="small" />}
              </button>

              <button
                onClick={shareMessage}
                aria-label="Share message"
                className="flex w-fit items-center justify-center gap-2 rounded-xl bg-[#7957F5] px-4 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#7957F5]/20 transition hover:bg-[#6845E8]">
                <ShareOutlined fontSize="small" />
              </button>

              <button
                onClick={deleteMessage}
                disabled={deleting}
                aria-label="Delete message"
                className="flex w-fit items-center justify-center gap-2 rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3.5 text-sm font-semibold text-red-200 transition hover:bg-red-400/20 disabled:opacity-50">
                <Delete fontSize="small" />
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
