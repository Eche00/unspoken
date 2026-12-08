"use client";

import React, { useState, useEffect } from "react";
import { CheckCircle, ContentCopy, IosShare, Link as LinkIcon, LockOutlined } from "@mui/icons-material";
import { getUser, type UnspknUser } from "@/utils/getUser";

function Page() {
  const [copied, setCopied] = useState(false);
  const [user, setUser] = useState<UnspknUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const profileLink = user?.username ? `https://unspoken-7omc.vercel.app/u/${encodeURIComponent(user.username)}` : "";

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
        if (mounted) {
          setError(err instanceof Error ? err.message : "Unable to load your profile.");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchUser();

    return () => {
      mounted = false;
    };
  }, []);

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
        await navigator.share({ title: "Send me an anonymous message", text: "Say what's on your mind. Your identity stays hidden.", url: profileLink });
      } catch (error) {
        if ((error as Error).name !== "AbortError") {
          await handleCopyLink();
        }
      }
    } else {
      await handleCopyLink();
    }
  };

  return (
    <div className="w-full px-4 font-[Inter,sans-serif] text-[#F8F7FC] antialiased">
      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap");

        h1,
        h2 {
          font-family: "Plus Jakarta Sans", sans-serif;
        }

        button:focus-visible,
        a:focus-visible {
          outline: 2px solid #7957f5;
          outline-offset: 3px;
        }
      `}</style>

      <div className="mx-auto flex w-full max-w-md flex-col justify-between">
        {/* main card */}
        <main className="flex flex-col gap-5">
          <section className="flex flex-col gap-6 rounded-2xl bg-white p-6 text-[#211B35] shadow-2xl sm:p-8">
            {/* profile picture and heading */}
            <div className="flex flex-col items-center gap-3 text-center">
              <img src={user?.photoURL || "/profile.jpeg"} alt="Your profile picture" className="-mt-12 h-24 w-24 rounded-full border-4 border-white object-cover shadow-lg ring-4 ring-[#E9DFFF]" />
              <div>
                <h1 className="text-balance text-2xl font-bold leading-[30px]">{loading ? "Getting your link..." : "Your link is ready!"}</h1>

                <p className="mt-2 text-[13px] leading-5 text-[#756F83]">{loading ? "Preparing your personal Unspoken link." : "Share your link and let people send you anonymous messages."}</p>
              </div>
            </div>

            {/* profile link */}
            <div className="flex flex-col gap-3">
              <label className="text-xs font-bold text-[#211B35]">Your personal link</label>

              <div className="flex items-center gap-3 rounded-xl border border-[#EAE6F1] bg-[#F8F7FC] p-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E9DFFF] text-[#633DDE]">
                  <LinkIcon sx={{ fontSize: 20 }} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#938CA2]">Unspoken profile</p>

                  <p className="mt-1 truncate font-mono text-[13px] font-medium text-[#211B35]">{loading ? "Loading your link..." : profileLink || "Link unavailable"}</p>
                </div>

                <span className={`h-2 w-2 shrink-0 rounded-full ${user ? "bg-[#31C48D]" : "bg-[#AEA6CF]"}`} />
              </div>

              <div className="flex items-center gap-1.5 px-1 text-[#756F83]">
                <LockOutlined sx={{ fontSize: 15 }} className="text-[#633DDE]" />
                <span className="text-[11px] font-semibold">Your identity stays protected</span>
              </div>

              {error && (
                <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                  {error}
                </p>
              )}
            </div>

            {/* actions */}
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={handleShareLink}
                disabled={loading || !profileLink}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#633DDE] px-6 py-3.5 text-sm font-semibold text-white shadow-md transition-all duration-150 hover:bg-[#7957F5] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60">
                <IosShare sx={{ fontSize: 19 }} />
                Share Link
              </button>

              <button
                type="button"
                onClick={handleCopyLink}
                disabled={loading || !profileLink}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#EAE6F1] bg-white px-6 py-3.5 text-sm font-semibold text-[#633DDE] transition-colors hover:bg-[#F4EEFF] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60">
                {copied ? <CheckCircle sx={{ fontSize: 19 }} /> : <ContentCopy sx={{ fontSize: 18 }} />}
                {copied ? "Copied successfully!" : "Copy Link"}
              </button>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

export default Page;
