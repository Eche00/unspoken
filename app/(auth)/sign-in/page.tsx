"use client";

import React, { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowForward, LockOpen } from "@mui/icons-material";

function Page() {
  const [phrase, setPhrase] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handlePhraseChange = (index: number, value: string) => {
    const updated = [...phrase];
    updated[index] = value
      .toLowerCase()
      .replace(/[^a-z]/g, "")
      .trim();
    setPhrase(updated);
    setError("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const words = phrase.map((word) => word.trim().toLowerCase());

    if (words.some((word) => !word)) {
      setError("Please enter all six words of your secret phrase.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // connect your secret phrase verification logic here
      // redirect to /dashboard only after successful verification
    } catch {
      setError("Unable to sign in. Please check your secret phrase.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-gradient-to-b from-[#F8F7FC] via-[#F4EEFF] to-[#E9DFFF] px-4 py-8 font-[Inter,sans-serif] text-[#211B35] antialiased">
      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500&family=Plus+Jakarta+Sans:wght@600;700;800&family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap");
        .material-symbols-outlined {
          display: inline-block;
          width: 1em;
          height: 1em;
          line-height: 1 !important;
          font-family: "Material Symbols Outlined";
          font-weight: normal;
          font-style: normal;
          font-size: 1em;
          letter-spacing: normal;
          text-transform: none;
          -webkit-font-feature-settings: "liga";
          -webkit-font-smoothing: antialiased;
        }
        h1,
        h2 {
          font-family: "Plus Jakarta Sans", sans-serif;
        }
        button:focus-visible,
        input:focus-visible,
        a:focus-visible {
          outline: 2px solid #7957f5;
          outline-offset: 3px;
        }
      `}</style>

      <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-md flex-col justify-between">
        <header className="flex items-center justify-center">
          <Link href="/" className="flex items-center rounded-lg">
            <img src="/logo.png" alt="Unspkn" className="h-10 w-auto object-contain" />
          </Link>
        </header>

        <main className="my-8 flex flex-col gap-5">
          <div className="flex flex-col gap-6 rounded-2xl border border-[#EAE6F1] bg-white p-6 text-[#211B35] shadow-xl sm:p-8">
            <div className="flex flex-col gap-2 text-center">
              <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-[#E9DFFF] text-[#633DDE]">
                <span className="material-symbols-outlined text-[28px]">
                  <LockOpen fontSize="small" />
                </span>
              </div>

              <h1 className="text-2xl font-bold leading-tight text-[#211B35]">Welcome back.</h1>

              <p className="text-xs leading-5 text-[#756F83]">Your space is waiting. Enter your six-word secret phrase to access your Unspkn account.</p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-[#211B35]">Your secret phrase</label>
                  <span className="rounded-full bg-[#E9DFFF] px-2.5 py-1 text-[10px] font-semibold text-[#633DDE]">6 WORDS</span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {phrase.map((word, index) => (
                    <div key={index} className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-[10px] text-[#AEA6CF]">{index + 1}.</span>
                      <input
                        type="text"
                        value={word}
                        onChange={(event) => handlePhraseChange(index, event.target.value)}
                        placeholder="Enter word"
                        autoComplete="off"
                        spellCheck={false}
                        aria-label={`Secret phrase word ${index + 1}`}
                        className="w-full rounded-xl border border-[#EAE6F1] bg-[#F8F7FC] py-3 pl-9 pr-3 font-mono text-sm text-[#211B35] placeholder:font-sans placeholder:text-xs placeholder:text-[#AEA6CF] transition-colors focus:border-[#7957F5] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7957F5]/20"
                      />
                    </div>
                  ))}
                </div>

                {error && (
                  <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                    {error}
                  </p>
                )}

                <p className="text-[11px] leading-5 text-[#756F83]">Enter the words in the exact order you received them when creating your account.</p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#633DDE] px-6 py-3.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#7957F5] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60">
                <span>{loading ? "Signing in..." : "Access My Inbox"}</span>
                <span className="material-symbols-outlined text-[18px]">
                  <ArrowForward fontSize="small" />
                </span>
              </button>
            </form>

            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-[#EAE6F1]" />
              <span className="text-[10px] font-medium uppercase tracking-wider text-[#AEA6CF]">New to Unspkn?</span>
              <div className="h-px flex-1 bg-[#EAE6F1]" />
            </div>

            <Link href="/get-link" className="inline-flex w-full items-center justify-center rounded-full border border-[#EAE6F1] bg-white px-6 py-3 text-sm font-semibold text-[#633DDE] transition-colors hover:bg-[#F8F7FC]">
              Get link
            </Link>
          </div>
        </main>

        <footer className="flex flex-col items-center gap-2 text-center">
          <p className="text-xs leading-[19px] text-[#756F83]">No email. No password. Just your secret phrase.</p>
          <span className="text-[10px] font-medium tracking-wide text-[#AEA6CF]">YOUR SPACE. YOUR RULES.</span>
        </footer>
      </div>
    </div>
  );
}

export default Page;
