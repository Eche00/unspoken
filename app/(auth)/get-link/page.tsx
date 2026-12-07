"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { createUnspknAccount, checkUsernameAvailable } from "@/utils/auth";
import { WORD_COUNT } from "@/utils/secretPhrase";

// simple placeholder avatar (inline SVG) so nothing else is needed
const defaultAvatar =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" fill="#E9DFFF"/><circle cx="64" cy="50" r="22" fill="#AEA6CF"/><path d="M20 120c0-26 19-42 44-42s44 16 44 42z" fill="#AEA6CF"/></svg>`,
  );

type Availability = "idle" | "checking" | "available" | "taken" | "invalid";

// resize an image file to a small square JPEG data URL (about 5-15 KB)
function resizeToDataUrl(file: File, size = 128): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Could not load image."));
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas unavailable."));
        // center-crop to a square
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function Page() {
  const [step, setStep] = useState<1 | 2>(1);
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [avatarPreview, setAvatarPreview] = useState(defaultAvatar);
  const [avatarData, setAvatarData] = useState<string | null>(null); // only set if user picked a photo
  const [phrase, setPhrase] = useState<string[]>([]);
  const [savedPhrase, setSavedPhrase] = useState(false);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [availability, setAvailability] = useState<Availability>("idle");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const cleanUsername = username.toLowerCase().replace(/[^a-z0-9_]/g, "");
  const displayUsername = cleanUsername || "yourname";

  // debounced username availability check
  useEffect(() => {
    if (!cleanUsername) {
      setAvailability("idle");
      return;
    }
    if (!/^[a-z0-9_]{3,20}$/.test(cleanUsername)) {
      setAvailability("invalid");
      return;
    }
    setAvailability("checking");
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const free = await checkUsernameAvailable(cleanUsername);
        if (!cancelled) setAvailability(free ? "available" : "taken");
      } catch {
        if (!cancelled) setAvailability("idle");
      }
    }, 400);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [cleanUsername]);

  // warn before leaving step 2: the phrase can never be shown again
  useEffect(() => {
    if (step !== 2) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [step]);

  const canSubmit = availability === "available" && !loading;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) return;
    setError("");
    setLoading(true);
    try {
      const res = await createUnspknAccount({ username: cleanUsername, bio });
      setPhrase(res.phrase.split(" "));
      setStep(2);

      // the user is signed in now, so save the avatar (best effort, never blocks signup)
      const uid = auth.currentUser?.uid;
      if (avatarData && uid) {
        updateDoc(doc(db, "users", uid), { avatar: avatarData }).catch((e) => console.error("Avatar save failed:", e));
      }
    } catch (e: any) {
      setError(e?.message || "Unable to create your account. Please try again.");
      if (String(e?.message).includes("already taken")) setAvailability("taken");
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    try {
      const small = await resizeToDataUrl(file);
      setAvatarPreview(small);
      setAvatarData(small);
    } catch {
      setError("Could not use that image. Try a different one.");
    }
  };

  const handleCopyPhrase = async () => {
    try {
      await navigator.clipboard.writeText(phrase.join(" "));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const badge = (() => {
    switch (availability) {
      case "checking":
        return { text: "Checking", icon: "progress_activity", bg: "bg-[#F8F7FC]", color: "text-[#756F83]", spin: true };
      case "available":
        return { text: "Available", icon: "check_circle", bg: "bg-[#ECFDF5]", color: "text-[#31C48D]", spin: false };
      case "taken":
        return { text: "Taken", icon: "cancel", bg: "bg-[#FEF2F2]", color: "text-[#E02424]", spin: false };
      case "invalid":
        return { text: "3-20 letters, numbers, _", icon: "info", bg: "bg-[#FFFBEB]", color: "text-[#B45309]", spin: false };
      default:
        return null;
    }
  })();

  return (
    <div className="min-h-screen flex flex-col justify-between bg-gradient-to-b from-[#F8F7FC] via-[#F4EEFF] to-[#E9DFFF] px-4 py-8 font-[Inter,sans-serif] text-[#211B35] antialiased">
      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500&family=Plus+Jakarta+Sans:wght@600;700;800&family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap");
        .material-symbols-outlined {
          display: inline-block;
          width: 1em;
          height: 1em;
          line-height: 1 !important;
          box-sizing: content-box;
          overflow: hidden;
          white-space: nowrap;
          direction: ltr;
          vertical-align: middle;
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
          <a href="/" className="flex items-center gap-2.5 rounded-lg">
            <img src="/logo.png" alt="Logo" className="h-10 w-full" />
          </a>
        </header>

        <main className="my-8 flex flex-col gap-5">
          <div className="flex flex-col gap-6 rounded-2xl border border-[#EAE6F1] bg-white p-6 text-[#211B35] shadow-xl sm:p-8">
            {step === 1 ? (
              <div className="flex flex-col gap-6">
                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                  <div className="flex items-center gap-4 rounded-xl border border-[#EAE6F1] bg-[#F8F7FC] p-3.5">
                    <button type="button" onClick={() => fileInputRef.current?.click()} aria-label="Upload optional profile picture" className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full bg-[#E9DFFF] ring-4 ring-[#E9DFFF] shadow-sm">
                      <img src={avatarPreview} alt="Profile preview" className="h-full w-full rounded-full object-cover" />
                      <span aria-hidden="true" className="absolute bottom-0 right-0 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-[#633DDE] text-white">
                        <span className="material-symbols-outlined text-[13px]">photo_camera</span>
                      </span>
                    </button>
                    <input ref={fileInputRef} type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[#211B35]">Profile photo</span>
                        <span className="rounded-full bg-[#E9DFFF] px-2 py-0.5 text-[11px] font-semibold text-[#633DDE]">Optional</span>
                      </div>
                      <p className="text-xs leading-5 text-[#756F83]">Tap to upload or keep the default.</p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="username-input" className="text-xs font-semibold text-[#211B35]">
                      Username
                    </label>
                    <div className="relative flex items-center">
                      <span className="absolute left-4 font-mono text-sm text-[#756F83]">@</span>
                      <input
                        id="username-input"
                        type="text"
                        required
                        maxLength={20}
                        autoComplete="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        value={username}
                        onChange={(event) => {
                          setUsername(event.target.value);
                          setError("");
                        }}
                        placeholder="yourname"
                        className="w-full rounded-xl border border-[#EAE6F1] bg-[#F8F7FC] py-3 pl-9 pr-32 text-sm text-[#211B35] transition-colors focus:border-[#7957F5] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7957F5]/20"
                      />
                      {badge && (
                        <span className={`absolute right-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold text-[#211B35] ${badge.bg}`}>
                          <span className={`material-symbols-outlined text-[14px] ${badge.color} ${badge.spin ? "animate-spin" : ""}`} style={{ fontVariationSettings: "'FILL' 1" }} aria-hidden="true">
                            {badge.icon}
                          </span>
                          <span>{badge.text}</span>
                        </span>
                      )}
                    </div>
                    <p className="truncate rounded-lg bg-[#E9DFFF]/60 px-3 py-2 font-mono text-xs text-[#633DDE]">unspoken.link/u/{displayUsername}</p>
                  </div>

                  <label className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#211B35]">Profile bio</span>
                      <span className="text-[11px] font-semibold text-[#756F83]">{bio.length}/160</span>
                    </div>
                    <input
                      type="text"
                      maxLength={160}
                      value={bio}
                      onChange={(event) => setBio(event.target.value)}
                      placeholder="Ask me anything anonymously!"
                      className="w-full rounded-xl border border-[#EAE6F1] bg-[#F8F7FC] px-4 py-3 text-sm text-[#211B35] placeholder:text-[#756F83] transition-colors focus:border-[#7957F5] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#7957F5]/20"
                    />
                  </label>

                  {error && (
                    <p role="alert" className="rounded-lg bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#B91C1C]">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={!canSubmit}
                    className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#633DDE] px-6 py-3.5 text-sm font-semibold text-white shadow-md transition-colors duration-150 hover:bg-[#7957F5] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-[#AEA6CF] disabled:active:scale-100">
                    {loading ? (
                      <>
                        <span className="material-symbols-outlined animate-spin text-[18px]" aria-hidden="true">
                          progress_activity
                        </span>
                        <span>Creating your space…</span>
                      </>
                    ) : (
                      <>
                        <span>Proceed</span>
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          arrow_forward
                        </span>
                      </>
                    )}
                  </button>
                </form>

                <p className="text-center text-xs text-[#756F83]">
                  Already have a secret phrase?{" "}
                  <a href="/sign-in" className="font-semibold text-[#633DDE] hover:underline">
                    Sign in
                  </a>
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-5">
                <div className="flex items-center justify-end">
                  <span className="rounded-full bg-[#E9DFFF] px-2.5 py-1 text-[11px] font-semibold text-[#633DDE]">Step 2 of 2</span>
                </div>

                <div className="flex flex-col gap-1.5 text-center">
                  <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-[#E9DFFF] text-[#633DDE]">
                    <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
                      key
                    </span>
                  </div>
                  <h2 className="text-2xl font-bold leading-[30px] text-[#211B35]">Save your secret phrase</h2>
                  <p className="text-xs leading-5 text-[#756F83]">
                    We don&apos;t store your email or your phrase. Keep these {WORD_COUNT} words safe. They are the only way to access <span className="font-semibold text-[#211B35]">@{cleanUsername}</span> again, and we can&apos;t recover them for
                    you.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5 rounded-xl bg-[#F8F7FC] p-4">
                  {phrase.map((word, index) => (
                    <div key={index} className="flex items-center gap-2 rounded-lg border border-[#EAE6F1] bg-white px-3 py-3">
                      <span className="font-mono text-[11px] tabular-nums text-[#AEA6CF]">{index + 1}.</span>
                      <span className="font-mono text-sm font-medium text-[#211B35]">{word}</span>
                    </div>
                  ))}
                </div>

                <button type="button" onClick={handleCopyPhrase} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#E9DFFF] px-4 py-3 text-xs font-semibold text-[#633DDE] transition-colors hover:bg-[#DED0FF]">
                  <span className="material-symbols-outlined text-base" aria-hidden="true">
                    {copied ? "check" : "content_copy"}
                  </span>
                  <span>{copied ? "Copied!" : "Copy Phrase"}</span>
                </button>

                <label className="flex cursor-pointer items-start gap-2.5">
                  <input type="checkbox" checked={savedPhrase} onChange={(event) => setSavedPhrase(event.target.checked)} className="mt-0.5 rounded-sm border-[#EAE6F1] text-[#633DDE] focus:ring-[#7957F5]" />
                  <span className="text-xs leading-5 text-[#756F83]">I&apos;ve stored my secret phrase somewhere safe.</span>
                </label>

                <a
                  href={savedPhrase ? "/dashboard" : undefined}
                  onClick={(event) => {
                    if (!savedPhrase) event.preventDefault();
                  }}
                  aria-disabled={!savedPhrase}
                  className={`inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-white shadow-md transition-colors ${savedPhrase ? "bg-[#633DDE] hover:bg-[#7957F5]" : "cursor-not-allowed bg-[#AEA6CF]"}`}>
                  <span>Enter My Inbox</span>
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </a>
              </div>
            )}
          </div>
        </main>

        <footer className="flex flex-col items-center gap-2 text-center">
          <p className="text-xs leading-[19px] text-[#756F83]">Private, zero-email, and protected by your secret phrase.</p>
          <span className="text-[10px] font-medium tracking-wide text-[#AEA6CF]">YOUR SPACE. YOUR RULES.</span>
        </footer>
      </div>
    </div>
  );
}

export default Page;
