"use client";

import { Icon } from "@/components/ui/Icon";
import { useState } from "react";

const steps = [
  { number: "01", icon: "link", title: "Create Your Link", description: "Set up your profile and get your own unique anonymous messaging link.", tone: "violet" },
  { number: "02", icon: "share", title: "Share It Anywhere", description: "Post your link on WhatsApp, Instagram, Snapchat, or wherever your friends are.", tone: "pink" },
  { number: "03", icon: "forum", title: "Discover Messages", description: "Receive honest, anonymous messages and share your favorites with the world.", tone: "violet" },
];

const privacyFeatures = [
  { icon: "badge", title: "Public handles", description: "Usernames are public identifiers; your email stays private." },
  { icon: "visibility_off", title: "Private inbox", description: "Messages are visible only to you unless you choose to share." },
  { icon: "no_accounts", title: "No sender login", description: "Senders never need an account to leave a message or reply." },
];

export default function Page() {
  const [message, setMessage] = useState("");
  const [feedback, setFeedback] = useState("");

  function handleDemoSend() {
    const outgoing = message.trim();
    if (!outgoing) {
      setMessage("You inspire so many people without even realizing it!");
    }
    setFeedback("Sent anonymously to @eche_codes!");
    window.setTimeout(() => {
      setMessage("");
    }, 300);
  }

  return (
    <div className="unspoken-page min-h-screen overflow-x-hidden bg-[#F8F7FC] font-[Inter,sans-serif] text-[#211B35] antialiased">
      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500&family=Plus+Jakarta+Sans:wght@600;700;800&family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap");
        .unspoken-page {
          --deep-midnight: #130f25;
          --dark-purple: #1d1738;
          --primary-violet: #7957f5;
          --electric-purple: #956bff;
          --soft-lavender: #e9dfff;
          --bright-pink: #ff6b9d;
          --pink-tint: #ffecef;
          --light-primary: #633dde;
          --light-surface: #f8f7fc;
          --surface-low: #f4eeff;
          --outline: #eae6f1;
          --muted: #756f83;
        }
        .unspoken-page * {
          box-sizing: border-box;
        }
        .unspoken-page h1,
        .unspoken-page h2,
        .unspoken-page h3 {
          font-family: "Plus Jakarta Sans", sans-serif;
        }
        .unspoken-page .material-symbols-outlined {
          font-family: "Material Symbols Outlined";
          font-weight: normal;
          font-style: normal;
          font-size: 1em;
          line-height: 1;
          letter-spacing: normal;
          text-transform: none;
          display: inline-block;
          white-space: nowrap;
          direction: ltr;
          -webkit-font-feature-settings: "liga";
          -webkit-font-smoothing: antialiased;
          font-variation-settings:
            "FILL" 0,
            "wght" 400;
        }
        .unspoken-page .float-slow {
          animation: unspokenFloatSlow 5s ease-in-out infinite;
        }
        .unspoken-page .float-delayed {
          animation: unspokenFloatDelayed 6s ease-in-out infinite;
        }
        @keyframes unspokenFloatSlow {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-8px);
          }
        }
        @keyframes unspokenFloatDelayed {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(8px);
          }
        }
        .unspoken-page a:focus-visible,
        .unspoken-page button:focus-visible,
        .unspoken-page textarea:focus-visible {
          outline: 2px solid #7957f5;
          outline-offset: 3px;
        }
        @media (prefers-reduced-motion: reduce) {
          .unspoken-page *,
          .unspoken-page *::before,
          .unspoken-page *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      {/* sticky navigation */}

      <main>
        {/* hero */}
        <section className="relative overflow-hidden pb-20 pt-14 lg:pb-28 lg:pt-20">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12">
            <div className="flex flex-col gap-6 lg:col-span-6">
              <div className="inline-flex self-start items-center gap-2 rounded-full border border-[#CAC1EC] bg-[#E9DFFF] px-3.5 py-1.5 text-[#1D0061]">
                <Icon className="text-base">lock</Icon>
                <span className="text-xs font-semibold">100% anonymous · Zero sign-up to send</span>
              </div>
              <h1 className="text-balance text-[32px] font-extrabold leading-[1.18] tracking-[-.75px] sm:text-[44px] lg:text-[56px] lg:leading-[1.11] lg:tracking-[-1.5px]">Your inbox. Their secrets. Zero names.</h1>
              <p className="max-w-prose text-[17px] leading-[26px] text-[#756F83]">Create your personal anonymous message link and discover what people really want to tell you. No names. No pressure. Just honest messages.</p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a href="/get-link" className="inline-flex items-center justify-center gap-2 rounded-full bg-[#633DDE] px-7 py-3.5 text-sm font-semibold text-white shadow-md transition hover:bg-[#7957F5] active:scale-[.98]">
                  <Icon className="text-xl">bolt</Icon>
                  Get Your Anonymous Link
                </a>
                <a href="#how-it-works" className="inline-flex items-center justify-center rounded-full border border-[#EAE6F1] bg-white px-6 py-3.5 text-sm font-semibold transition hover:bg-[#F4EEFF] active:scale-[.98]">
                  See How It Works
                </a>
              </div>
              <div className="flex items-center gap-4 pt-2">
                <div className="flex -space-x-2">
                  <img src="/hero1.jpeg" alt="Creator avatar" className="h-8 w-8 shrink-0 rounded-full object-cover ring-2 ring-[#F8F7FC]" />
                  <img src="/hero2.jpeg" alt="Creator avatar" className="h-8 w-8 shrink-0 rounded-full object-cover ring-2 ring-[#F8F7FC]" />
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E9DFFF] text-[11px] font-semibold text-[#1D0061] ring-2 ring-[#F8F7FC]">+12k</div>
                </div>
                <p className="text-[13px] leading-[19px]">Trusted by creators, friends, and communities daily</p>
              </div>
            </div>

            {/* phone mockup and floating notes */}
            <div className="relative flex items-center justify-center py-6 lg:col-span-6">
              <div aria-hidden="true" className="pointer-events-none absolute -right-4 -top-4 h-72 w-72 rounded-full bg-[#E9DFFF]/70 blur-3xl" />
              <div aria-hidden="true" className="pointer-events-none absolute bottom-0 left-4 h-56 w-56 rounded-full bg-[#FFECEF]/80 blur-3xl" />
              <div className="relative z-10 w-full max-w-[320px] rounded-2xl border-4 border-[#1D1738] bg-[#130F25] p-3 shadow-2xl">
                <div className="flex flex-col overflow-hidden rounded-xl bg-[#1D1738]">
                  <div className="flex items-center justify-between bg-gradient-to-br from-[#1D1738] to-[#633DDE] px-5 pb-4 pt-5 text-white">
                    <div className="flex items-center gap-2.5">
                      <img src="/hero1.jpeg" alt="Eche avatar" className="h-9 w-9 rounded-full object-cover ring-2 ring-white/40" />
                      <div>
                        <p className="text-sm font-semibold">@eche_codes</p>
                        <p className="text-[11px] text-[#E9DFFF]">4 new secrets</p>
                      </div>
                    </div>
                    <Icon className="text-xl">notifications_active</Icon>
                  </div>
                  <div className="flex flex-col gap-3 bg-[#130F25] p-4">
                    <div className="flex flex-col gap-1.5 rounded-lg border border-[#322C4E] bg-[#1D1738] p-3.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] text-[#E9DFFF]">Unread · 2m ago</span>
                        <span className="h-2 w-2 rounded-full bg-[#FF6B9D]" />
                      </div>
                      <p className="text-[13px] leading-[19px] text-[#F8F7FC]">&quot;I&apos;ve wanted to tell you this for so long...&quot;</p>
                    </div>
                    <div className="flex flex-col gap-1.5 rounded-lg border border-[#322C4E] bg-[#1D1738] p-3.5">
                      <span className="text-[11px] text-[#AEA6CF]">14m ago</span>
                      <p className="text-[13px] leading-[19px] text-[#F8F7FC]">&quot;You have the best energy!&quot;</p>
                    </div>
                    <div className="flex flex-col gap-1.5 rounded-lg border border-[#322C4E] bg-[#1D1738] p-3.5">
                      <span className="text-[11px] text-[#AEA6CF]">1h ago</span>
                      <p className="text-[13px] leading-[19px] text-[#F8F7FC]">&quot;You&apos;re genuinely an amazing person.&quot;</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="float-slow absolute -left-4 sm:top-2 top-[-40px] z-20  max-w-[210px] flex-col gap-1.5 rounded-xl border border-[#EAE6F1] bg-white p-4 shadow-lg sm:flex lg:-left-16">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FFECEF] text-[#CD4476]">
                    <Icon className="text-sm">favorite</Icon>
                  </span>
                  <span className="text-[11px] font-semibold text-[#756F83]">New secret</span>
                </div>
                <p className="text-[13px] font-medium leading-[19px]">&quot;Someone has a little crush on you 👀&quot;</p>
              </div>
              <div className="float-delayed absolute -right-2 sm:bottom-14 bottom-[-40px] z-20  max-w-[210px] flex-col gap-1.5 rounded-xl border border-[#EAE6F1] bg-white p-4 shadow-lg sm:flex lg:-right-8">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E9DFFF] text-[#1D0061]">
                    <Icon className="text-sm">auto_awesome</Icon>
                  </span>
                  <span className="text-[11px] font-semibold text-[#633DDE]">Shared reply</span>
                </div>
                <p className="text-[13px] font-medium leading-[19px]">&quot;Wait, who wrote this?! Best compliment ever.&quot;</p>
              </div>
            </div>
          </div>
        </section>

        {/* how it works */}
        <section id="how-it-works" className="border-y border-[#EAE6F1] bg-white py-20">
          <div className="mx-auto flex max-w-6xl flex-col gap-12 px-6">
            <div className="flex max-w-2xl flex-col gap-3">
              <span className="text-xs font-semibold text-[#633DDE]">How it works</span>
              <h2 className="text-balance text-[28px] font-extrabold leading-[1.22] tracking-[-.5px] sm:text-[40px] sm:leading-[46px]">Three steps to honest conversations.</h2>
            </div>
            <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
              {steps.map((step) => (
                <article key={step.number} className="flex h-full flex-col gap-4 rounded-2xl border border-[#EAE6F1] bg-[#F8F7FC] p-7">
                  <div className="flex items-center justify-between">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${step.tone === "pink" ? "bg-[#FFECEF] text-[#3F001B]" : "bg-[#E9DFFF] text-[#1D0061]"}`}>
                      <Icon className="text-2xl">{step.icon}</Icon>
                    </div>
                    <span className="font-mono text-[13px] font-medium text-[#756F83]">{step.number}</span>
                  </div>
                  <h3 className="text-xl font-bold leading-[26px]">{step.title}</h3>
                  <p className="text-[15px] leading-[22px] text-[#756F83]">{step.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* interactive preview */}
        <section id="preview" className="py-20">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12">
            <div className="flex flex-col gap-5 lg:col-span-5">
              <span className="text-xs font-semibold text-[#633DDE]">Try the experience</span>
              <h2 className="text-balance text-[28px] font-extrabold leading-[1.22] tracking-[-.5px] sm:text-[40px] sm:leading-[46px]">Frictionless for your friends to send.</h2>
              <p className="text-pretty text-[15px] leading-[22px] text-[#756F83]">Anyone with your link can drop a note in seconds, no app download, no sign-up wall, and zero identity tracking.</p>
              <div className="flex flex-col gap-3 pt-2">
                <div className="flex items-start gap-3 rounded-xl border border-[#EAE6F1] bg-white p-4">
                  <Icon className="mt-0.5 text-xl text-[#633DDE]">chat_bubble_outline</Icon>
                  <p className="text-[13px] leading-[19px]">&quot;Your recent design thread actually helped me land my internship!&quot;</p>
                </div>
                <div className="flex items-start gap-3 rounded-xl border border-[#EAE6F1] bg-white p-4">
                  <Icon className="mt-0.5 text-xl text-[#FF6B9D]">favorite</Icon>
                  <p className="text-[13px] leading-[19px]">&quot;Drop the playlist you were listening to on stream yesterday.&quot;</p>
                </div>
              </div>
            </div>
            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-[#322C4E] bg-gradient-to-br from-[#130F25] to-[#1D1738] p-6 shadow-xl sm:p-8">
                <div className="flex flex-col gap-5 rounded-xl bg-white p-6 shadow-lg">
                  <div className="flex items-center gap-3.5">
                    <img src="/hero2.jpeg" alt="Eche profile" className="h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-[#E9DFFF]" />
                    <div>
                      <p className="text-base font-semibold">@eche_codes</p>
                      <p className="text-[13px] leading-[19px] text-[#756F83]">Send me an anonymous message!</p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <label htmlFor="demo-msg" className="text-xs font-semibold">
                      Your anonymous message
                    </label>
                    <textarea
                      id="demo-msg"
                      rows={3}
                      value={message}
                      onChange={(event) => {
                        setMessage(event.target.value);
                        setFeedback("");
                      }}
                      placeholder="Type something you've always wanted to say..."
                      className="w-full resize-none rounded-xl border border-[#EAE6F1] bg-[#F8F7FC] p-3.5 text-[15px] leading-[22px] text-[#211B35] placeholder:text-[#756F83] focus:border-[#7957F5] focus:outline-none focus:ring-2 focus:ring-[#7957F5]/20"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-[13px] text-[#756F83]">
                      <Icon className="text-base text-[#633DDE]">verified_user</Icon>
                      Identity hidden
                    </span>
                    <button
                      type="button"
                      onClick={handleDemoSend}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#633DDE] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#7957F5] active:scale-[.98]">
                      <Icon className="text-lg">send</Icon>
                      Send Message
                    </button>
                  </div>
                  {feedback && (
                    <p role="status" aria-live="polite" className="text-[13px] font-medium text-[#633DDE]">
                      {feedback}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* public threads */}
        <section className="bg-[#130F25] py-20 text-[#F8F7FC]">
          <div className="mx-auto flex max-w-6xl flex-col gap-12 px-6">
            <div className="flex max-w-2xl flex-col gap-3">
              <span className="text-xs font-semibold text-[#FF6B9D]">Public threads</span>
              <h2 className="text-balance text-[28px] font-extrabold leading-[1.22] tracking-[-.5px] sm:text-[40px] sm:leading-[46px]">Some messages are too good to keep private.</h2>
              <p className="text-[15px] leading-[22px] text-[#AEA6CF]">Share your favorite inbox notes to a public card where anyone can jump in and reply anonymously.</p>
            </div>
            <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2">
              <article className="flex h-full flex-col gap-4 rounded-2xl border border-[#322C4E] bg-[#1D1738] p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#330099] px-3 py-1 text-[11px] font-semibold text-[#E9DFFF]">Shared anonymously</span>
                  <span className="text-[13px] tabular-nums text-[#AEA6CF]">18 replies</span>
                </div>
                <p className="text-xl font-bold leading-[26px]">&quot;What&apos;s one unpopular opinion you stand by 100%?&quot;</p>
                <div className="mt-auto flex flex-col gap-2.5 border-t border-[#322C4E] pt-4">
                  <div className="flex items-start gap-2.5 rounded-lg bg-[#130F25]/70 p-3">
                    <Icon className="mt-0.5 text-lg text-[#FF6B9D]">subdirectory_arrow_right</Icon>
                    <p className="text-[13px] leading-[19px]">&quot;Voice notes over 45 seconds should come with a summary.&quot;</p>
                  </div>
                  <div className="flex items-start gap-2.5 rounded-lg bg-[#130F25]/70 p-3">
                    <Icon className="mt-0.5 text-lg text-[#956BFF]">subdirectory_arrow_right</Icon>
                    <p className="text-[13px] leading-[19px]">&quot;Pineapple on pizza is actually elite when it&apos;s roasted.&quot;</p>
                  </div>
                </div>
              </article>
              <article className="flex h-full flex-col gap-4 rounded-2xl border border-[#322C4E] bg-[#1D1738] p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#650030] px-3 py-1 text-[11px] font-semibold text-[#FFD9E1]">Shared anonymously</span>
                  <span className="text-[13px] tabular-nums text-[#AEA6CF]">9 replies</span>
                </div>
                <p className="text-xl font-bold leading-[26px]">&quot;Someone in our friend group is secretly an incredible singer and we need to talk about it.&quot;</p>
                <div className="mt-auto flex flex-col gap-2.5 border-t border-[#322C4E] pt-4">
                  <div className="flex items-start gap-2.5 rounded-lg bg-[#130F25]/70 p-3">
                    <Icon className="mt-0.5 text-lg text-[#FF6B9D]">subdirectory_arrow_right</Icon>
                    <p className="text-[13px] leading-[19px]">&quot;We all know it&apos;s Maya, drop the SoundCloud link already.&quot;</p>
                  </div>
                  <div className="flex items-start gap-2.5 rounded-lg bg-[#130F25]/70 p-3">
                    <Icon className="mt-0.5 text-lg text-[#956BFF]">subdirectory_arrow_right</Icon>
                    <p className="text-[13px] leading-[19px]">&quot;Karaoke night this Friday is going to expose everyone.&quot;</p>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* privacy */}
        <section id="privacy" className="border-b border-[#EAE6F1] bg-white py-20">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div
                role="img"
                aria-label="Illustration of a shield protecting anonymous messages"
                className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl border border-[#EAE6F1] bg-gradient-to-br from-[#F4EEFF] via-white to-[#FFECEF] shadow-sm">
                <div className="absolute -left-10 -top-10 h-48 w-48 rounded-full bg-[#E9DFFF]/80 blur-3xl" />
                <div className="absolute -bottom-12 -right-8 h-52 w-52 rounded-full bg-[#FFECEF] blur-3xl" />
                <div className="relative flex h-40 w-40 items-center justify-center rounded-[2.5rem] bg-gradient-to-br from-[#7957F5] to-[#CD4476] text-white shadow-2xl">
                  <Icon className="text-[88px]">shield_lock</Icon>
                  <span className="absolute -right-3 -top-3 flex h-12 w-12 items-center justify-center rounded-2xl border-4 border-white bg-[#31C48D] text-white shadow-lg">
                    <Icon className="text-2xl">check</Icon>
                  </span>
                </div>
                <div className="absolute bottom-6 left-6 rounded-xl border border-[#EAE6F1] bg-white/90 px-4 py-3 shadow-lg backdrop-blur">
                  <p className="text-xs font-semibold text-[#633DDE]">PRIVATE BY DESIGN</p>
                  <p className="mt-1 text-[11px] text-[#756F83]">Your identity stays yours.</p>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-6 lg:col-span-7">
              <span className="text-xs font-semibold text-[#633DDE]">Privacy first</span>
              <h2 className="text-balance text-[28px] font-extrabold leading-[1.22] tracking-[-.5px] sm:text-[40px] sm:leading-[46px]">Your identity stays yours.</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {privacyFeatures.map((feature) => (
                  <article key={feature.title} className="flex flex-col gap-2 rounded-xl border border-[#EAE6F1] bg-[#F8F7FC] p-5">
                    <Icon className="text-2xl text-[#633DDE]">{feature.icon}</Icon>
                    <h3 className="text-base font-semibold">{feature.title}</h3>
                    <p className="text-[13px] leading-[19px] text-[#756F83]">{feature.description}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* final call to action */}
        <section className="py-20">
          <div className="mx-auto max-w-4xl px-6">
            <div className="flex flex-col items-center gap-5 rounded-2xl bg-gradient-to-br from-[#130F25] via-[#1D1738] to-[#633DDE] p-10 text-center shadow-xl sm:p-14">
              <h2 className="text-balance text-[28px] font-extrabold leading-[1.22] text-white sm:text-[40px] sm:leading-[46px]">Ready to find out what people really think?</h2>
              <p className="max-w-prose text-[17px] leading-[26px] text-[#E9DFFF]">Your anonymous inbox is one click away.</p>
              <a href="/get-link" className="mt-2 inline-flex items-center justify-center rounded-full bg-white px-8 py-3.5 text-sm font-semibold text-[#633DDE] shadow-md transition hover:bg-[#F4EEFF] active:scale-[.98]">
                Create My Free Link
              </a>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
