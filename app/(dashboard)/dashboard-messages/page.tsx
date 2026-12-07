"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FavoriteBorder, AutoAwesome, Headphones, ChatBubbleOutlineOutlined, InboxOutlined, ArrowDownward, Delete, VisibilityOutlined, LockOutlined, ArrowForward, ArrowForwardIos } from "@mui/icons-material";

type MessageStatus = "unread" | "read";
type Message = { id: number; status: MessageStatus; icon: React.ElementType; time: string; text: string };

const initialMessages: Message[] = [
  { id: 1, status: "unread", icon: FavoriteBorder, time: "12m ago", text: "Someone thinks you're really special. They just haven't found the courage to tell you." },
  { id: 2, status: "unread", icon: FavoriteBorder, time: "1h ago", text: "Your Figma breakdown yesterday saved me hours on my portfolio project. Thank you!" },
  { id: 3, status: "read", icon: FavoriteBorder, time: "Yesterday", text: "What's one unpopular opinion you stand by 100%?" },
  { id: 4, status: "read", icon: FavoriteBorder, time: "Dec 4", text: "Drop the playlist you were listening to on stream yesterday, the vibes were immaculate." },
  { id: 5, status: "read", icon: FavoriteBorder, time: "Dec 4", text: "Drop the playlist you were listening to on stream yesterday, the vibes were immaculate." },
  { id: 6, status: "read", icon: FavoriteBorder, time: "Dec 4", text: "Drop the playlist you were listening to on stream yesterday, the vibes were immaculate." },
  { id: 7, status: "read", icon: FavoriteBorder, time: "Dec 4", text: "Drop the playlist you were listening to on stream yesterday, the vibes were immaculate." },
  { id: 8, status: "read", icon: FavoriteBorder, time: "Dec 4", text: "Drop the playlist you were listening to on stream yesterday, the vibes were immaculate." },
  { id: 9, status: "read", icon: FavoriteBorder, time: "Dec 4", text: "Drop the playlist you were listening to on stream yesterday, the vibes were immaculate." },
  { id: 9, status: "read", icon: FavoriteBorder, time: "Dec 4", text: "Drop the playlist you were listening to on stream yesterday, the vibes were immaculate." },
  { id: 9, status: "read", icon: FavoriteBorder, time: "Dec 4", text: "Drop the playlist you were listening to on stream yesterday, the vibes were immaculate." },
  { id: 9, status: "read", icon: FavoriteBorder, time: "Dec 4", text: "Drop the playlist you were listening to on stream yesterday, the vibes were immaculate." },
  { id: 9, status: "read", icon: FavoriteBorder, time: "Dec 4", text: "Drop the playlist you were listening to on stream yesterday, the vibes were immaculate." },
];

function Page() {
  const [messages, setMessages] = useState(initialMessages);
  const [sort, setSort] = useState<"newest" | "oldest">("newest");

  const visibleMessages = sort === "oldest" ? [...messages].reverse() : messages;

  const toggleReadStatus = (id: number) => {
    setMessages((current) => current.map((message) => (message.id === id ? { ...message, status: "read" } : message)));
  };

  const deleteMessage = (id: number) => {
    setMessages((current) => current.filter((message) => message.id !== id));
  };

  return (
    <div className="w-full px-4  font-[Inter,sans-serif] text-[#F8F7FC] antialiased ">
      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap");

        h1,
        h2,
        h3 {
          font-family: "Plus Jakarta Sans", sans-serif;
        }

        button:focus-visible,
        a:focus-visible,
        select:focus-visible {
          outline: 2px solid #7957f5;
          outline-offset: 3px;
        }
      `}</style>

      <main className="mx-auto w-full max-w-3xl pt-5">
        {/* heading */}
        <section>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Your Messages</h1>
          <p className="mt-2 text-sm leading-6 text-[#D0C9E2]">A little curiosity, a little kindness, and a few things left unsaid.</p>
        </section>

        {/* conversation list */}
        <section className="flex flex-col">
          {visibleMessages.length > 0 ? (
            <div className="overflow-hidden pb-16 h-[70vh] overflow-scroll">
              {visibleMessages.map((message, index) => {
                const unread = message.status === "unread";
                const MessageIcon = message.icon;

                return (
                  <div key={message.id} className={`group flex items-center gap-3 px-2 py-4 transition hover:bg-white/[0.07] sm:gap-4 sm:px-5 ${index !== visibleMessages.length - 1 ? "border-b border-white/[0.08]" : ""}`}>
                    {/* avatar */}
                    <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#7957F5] to-[#633DDE] text-white shadow-lg shadow-black/10 sm:h-[52px] sm:w-[52px]">
                      <MessageIcon sx={{ fontSize: 23 }} />
                      {unread && <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-[#211B35] bg-[#A995FF]" />}
                    </div>

                    {/* message info */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-3">
                        <p className={`truncate text-sm ${unread ? "font-bold text-white" : "font-semibold text-[#E2DCEF]"}`}>New message</p>
                        <span className={`shrink-0 text-[10px] ${unread ? "font-semibold text-[#C7B7FF]" : "text-[#A99FBE]"}`}>{message.time}</span>
                      </div>

                      <p className={`mt-1 truncate text-xs ${unread ? "font-medium text-[#D8CFF0]" : "text-[#A99FBE]"}`}>{unread ? "You have a new anonymous message" : "Anonymous message"}</p>
                    </div>

                    {/* actions */}
                    <div className="flex shrink-0 items-center gap-1">
                      <Link
                        href={`/dashboard-messages/${message.id}`}
                        onClick={() => {
                          if (unread) toggleReadStatus(message.id);
                        }}
                        aria-label="Open message"
                        className="flex h-9 w-9 items-center justify-center rounded-full text-[#C7B7FF] transition hover:bg-white/10 hover:text-white">
                        <ArrowForwardIos fontSize="small" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/20 bg-white/[0.04] px-6 py-16 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-[#C7B7FF]">
                <InboxOutlined sx={{ fontSize: 28 }} />
              </div>
              <h3 className="text-base font-bold text-white">No messages yet</h3>
              <p className="mt-2 max-w-xs text-sm leading-6 text-[#C5BADF]">Your anonymous messages will appear here when someone sends you one.</p>
            </div>
          )}
        </section>

        <p className="pb-2 text-center text-[11px] text-white/50">Your identity stays protected. Every message is anonymous.</p>
      </main>
    </div>
  );
}

export default Page;
