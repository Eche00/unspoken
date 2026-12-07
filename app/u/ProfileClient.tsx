"use client";

import { useState, useEffect, type FormEvent } from "react";
import { useParams } from "next/navigation";
import { collection, doc, getDoc, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { sendMessege } from "@/utils/sendMessage";

interface Profile {
  uid: string;
  username: string;
  bio: string;
  photoURL: string | null;
}

export default function ProfileClient() {
  const params = useParams<{ username: string }>();
  const username = params.username?.toLowerCase();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  // get the profile using the username in the url
  useEffect(() => {
    let mounted = true;

    const fetchProfile = async () => {
      try {
        if (!username || !/^[a-z0-9_]{3,20}$/.test(username)) {
          throw new Error("This profile does not exist.");
        }

        const usernameRef = doc(db, "usernames", username);
        const usernameSnap = await getDoc(usernameRef);

        if (!usernameSnap.exists()) {
          throw new Error("This profile does not exist.");
        }

        const uid = usernameSnap.data().uid;

        if (!uid) {
          throw new Error("Unable to load this profile.");
        }

        const userRef = doc(db, "users", uid);
        const userSnap = await getDoc(userRef);

        if (!userSnap.exists()) {
          throw new Error("This profile does not exist.");
        }

        const userData = userSnap.data();

        if (!mounted) return;

        setProfile({ uid, username: userData.username, bio: userData.bio || "", photoURL: userData.photoURL || userData.avatarUrl || null });
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : "Unable to load this profile.");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchProfile();

    return () => {
      mounted = false;
    };
  }, [username]);

  // submit anonymous message
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!message.trim() || !profile || sending) return;

    if (message.trim().length > 300) {
      setError("Your message cannot exceed 300 characters.");
      return;
    }

    setSending(true);
    setError("");

    try {
      await sendMessege({ recipientUid: profile.uid, recipientUsername: profile.username, message: message.trim() });

      setSent(true);
      setMessage("");
    } catch (err) {
      console.error("Message submission failed:", err);
      setError(err instanceof Error ? err.message : "Unable to send your message. Please try again.");
    } finally {
      setSending(false);
    }
  }
  function handleSendAnother() {
    setMessage("");
    setError("");
    setSent(false);
  }

  return (
    <div className="min-h-screen flex flex-col justify-between bg-gradient-to-b from-[#130F25] via-[#1D1738] to-[#633DDE] px-4 py-8 font-[Inter,sans-serif] text-[#F8F7FC] antialiased">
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
        textarea:focus-visible,
        a:focus-visible {
          outline: 2px solid #7957f5;
          outline-offset: 3px;
        }
      `}</style>

      <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-md flex-col justify-between">
        <header className="flex items-center justify-center gap-2">
          <img src="/logolight.png" alt="Logo" className="h-16 w-27" />
        </header>

        <main className="my-6 flex flex-col gap-5">
          {/* loading state */}
          {loading ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl bg-white p-10 text-center text-[#211B35] shadow-2xl">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#E9DFFF] border-t-[#633DDE]" />
              <p className="text-sm font-medium">Loading profile...</p>
            </div>
          ) : !profile ? (
            /* profile not found */
            <div className="flex flex-col items-center gap-4 rounded-2xl bg-white p-8 text-center text-[#211B35] shadow-2xl">
              <span className="material-symbols-outlined text-4xl text-[#633DDE]">person_off</span>

              <h1 className="text-xl font-bold">Profile not found</h1>

              <p className="text-sm leading-6 text-[#756F83]">{error || "This Unspkn profile doesn't exist or is no longer available."}</p>

              <a href="/" className="rounded-full bg-[#633DDE] px-6 py-3 text-sm font-semibold text-white hover:bg-[#7957F5]">
                Go Home
              </a>
            </div>
          ) : !sent ? (
            /* send message card */
            <div id="send-card" className="flex flex-col gap-5 rounded-2xl bg-white p-6 text-[#211B35] shadow-2xl">
              {/* profile picture and heading */}
              <div className="flex flex-col items-center gap-3 text-center">
                <img src={profile.photoURL || "/hero1.jpeg"} alt={`${profile.username}'s profile picture`} className="-mt-12 h-20 w-20 rounded-full object-cover ring-4 ring-[#E9DFFF] shadow-md" />

                <div>
                  <h1 className="text-balance text-2xl font-bold leading-[30px]">Send an anonymous message to @{profile.username}</h1>

                  <p className="mt-1 text-[13px] leading-[19px] text-[#756F83]">Say what's on your mind. Your identity stays hidden.</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <textarea
                    id="anon-textarea"
                    rows={4}
                    maxLength={300}
                    value={message}
                    onChange={(event) => {
                      setMessage(event.target.value);
                      setError("");
                    }}
                    placeholder="Type something you've always wanted to say..."
                    required
                    className="w-full resize-none rounded-lg border border-[#EAE6F1] bg-[#F8F7FC] p-4 text-[15px] leading-[22px] text-[#211B35] placeholder:text-[#756F83] focus:border-[#7957F5] focus:outline-none focus:ring-2 focus:ring-[#7957F5]/20"
                  />

                  <div className="flex items-center justify-between px-1">
                    <span className="inline-flex items-center gap-1 text-[13px] leading-[19px] text-[#756F83]">
                      <span className="material-symbols-outlined text-[15px] text-[#633DDE]" aria-hidden="true">
                        lock
                      </span>

                      <span className="text-[11px] font-semibold">100% anonymous</span>
                    </span>

                    <span className="font-mono text-[13px] font-medium tabular-nums text-[#756F83]">{message.length}/300</span>
                  </div>
                </div>

                {error && (
                  <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={sending || !message.trim()}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#633DDE] px-6 py-3.5 text-sm font-semibold text-white shadow-md transition-colors duration-150 hover:bg-[#7957F5] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    {sending ? "progress_activity" : "send"}
                  </span>

                  {sending ? "Sending..." : "Send Message"}
                </button>
              </form>
            </div>
          ) : (
            /* successful submission */
            <div id="sent-card" className="flex flex-col items-center gap-4 rounded-2xl bg-white p-8 text-center text-[#211B35] shadow-2xl">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#ECFDF5] text-[#31C48D]">
                <span className="material-symbols-outlined text-[36px]" style={{ fontVariationSettings: "'FILL' 1" }} aria-hidden="true">
                  check_circle
                </span>
              </div>

              <h2 className="text-2xl font-bold leading-[30px]">Your message has been sent anonymously!</h2>

              <p className="text-[15px] leading-[22px] text-[#756F83]">@{profile.username} will see it in their private inbox without ever knowing who sent it.</p>

              <button type="button" onClick={handleSendAnother} className="w-full rounded-full bg-[#E9DFFF] py-3 text-sm font-semibold text-[#1D0061] transition-colors hover:bg-[#E9DFFF]/80">
                Send Another Message
              </button>
            </div>
          )}
        </main>

        <footer className="flex flex-col items-center gap-3 text-center">
          <p className="text-[13px] leading-[19px] text-[#E9DFFF]">Want to receive anonymous messages too?</p>

          <a href="/get-link" className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#633DDE] shadow-lg transition-transform hover:bg-[#F4EEFF] active:scale-[0.98]">
            Get Your Own Link
          </a>
        </footer>
      </div>
    </div>
  );
}
