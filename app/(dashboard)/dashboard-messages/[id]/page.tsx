"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { FavoriteBorder, ArrowBack, ContentCopy, Check, ShareOutlined, LockOutlined, AutoAwesome, ArrowForward, Screenshot, Camera } from "@mui/icons-material";

const messages = [
  { id: 1, time: "12m ago", date: "Just now", text: "Someone thinks you're really special. They just haven't found the courage to tell you." },
  { id: 2, time: "1h ago", date: "Today", text: "Your Figma breakdown yesterday saved me hours on my portfolio project. Thank you!" },
  { id: 3, time: "Yesterday", date: "Yesterday", text: "What's one unpopular opinion you stand by 100%?" },
  { id: 4, time: "Dec 4", date: "December 4", text: "Drop the playlist you were listening to on stream yesterday, the vibes were immaculate." },
  { id: 5, time: "Dec 4", date: "December 4", text: "You have a really interesting way of looking at things. I hope you never lose that." },
  { id: 6, time: "Dec 4", date: "December 4", text: "I wanted to tell you that you inspire me more than you probably realise." },
  { id: 7, time: "Dec 4", date: "December 4", text: "What's something you've always wanted to do but haven't had the courage to try?" },
  { id: 8, time: "Dec 4", date: "December 4", text: "Your energy is honestly contagious. Keep being yourself." },
  { id: 9, time: "Dec 4", date: "December 4", text: "There's something about you that makes people feel comfortable being themselves." },
];

export default function MessageDetailPage() {
  const params = useParams();
  const id = Number(params.id);
  const [copied, setCopied] = useState(false);

  const message = messages.find((item) => item.id === id);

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
        // sharing cancelled or unavailable
      }
    } else {
      await copyMessage();
    }
  };

  return (
    <main className=" w-full  px-4  font-[Inter,sans-serif] text-[#F8F7FC] antialiased pt-20">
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
        {!message ? (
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
              {/* decorative elements */}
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

            {/* actions */}
            <div className="mt-7 flex items-center justify-center gap-3">
              <button onClick={copyMessage} className="w-fit flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10">
                <Camera fontSize="small" />
              </button>

              <button onClick={shareMessage} className="w-fit flex items-center justify-center gap-2 rounded-xl bg-[#7957F5] px-4 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#7957F5]/20 transition hover:bg-[#6845E8]">
                <ShareOutlined fontSize="small" />
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
