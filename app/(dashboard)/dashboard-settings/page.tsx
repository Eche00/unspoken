"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { NotificationsNone, ChevronRight, CameraAltOutlined, Person, LogoutOutlined } from "@mui/icons-material";
import { auth, db } from "@/lib/firebase";
import { uploadImage, validateImage } from "@/utils/uploadImage";

type Settings = { newMessageAlerts: boolean; weeklySummary: boolean };
type Profile = { uid: string; username: string; bio: string; photo: string };

const DEFAULT_SETTINGS: Settings = { newMessageAlerts: true, weeklySummary: false };
const BIO_MAX = 160;

const sections = [
  { id: "account", label: "Account", icon: Person },
  { id: "notifications", label: "Notifications", icon: NotificationsNone },
];

// Defined outside the page component so they aren't recreated on every render
function Toggle({ label, description, checked, onChange }: { label: string; description: string; checked: boolean; onChange: () => void }) {
  return (
    <div className="flex items-center justify-between gap-5 border-b border-white/[0.07] py-5 last:border-0">
      <div>
        <p className="text-sm font-semibold text-white">{label}</p>
        <p className="mt-1 text-xs leading-relaxed text-[#A49BBE]">{description}</p>
      </div>
      <button type="button" onClick={onChange} aria-label={`Toggle ${label}`} aria-pressed={checked} className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? "bg-[#7957F5]" : "bg-white/15"}`}>
        <span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all ${checked ? "left-6" : "left-1"}`} />
      </button>
    </div>
  );
}

function SectionHeading({ title, description }: { title: string; description: string }) {
  return (
    <div className="mb-6">
      <h2 className="text-lg font-bold text-white">{title}</h2>
      <p className="mt-1 text-sm text-[#A49BBE]">{description}</p>
    </div>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return <div className="mb-20 rounded-2xl border border-white/[0.08] bg-[#1D1738]/60 px-5 sm:px-6">{children}</div>;
}

export default function SettingsPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const settingsRef = useRef<Settings>(DEFAULT_SETTINGS); // always holds the latest settings

  const [activeSection, setActiveSection] = useState("account");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  // photo
  const [uploading, setUploading] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  // bio
  const [editingBio, setEditingBio] = useState(false);
  const [bioDraft, setBioDraft] = useState("");
  const [savingBio, setSavingBio] = useState(false);
  const [bioError, setBioError] = useState<string | null>(null);

  // notifications
  const [settingsError, setSettingsError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        router.replace("/get-link");
        return;
      }

      try {
        const snap = await getDoc(doc(db, "users", user.uid));
        if (cancelled) return;

        if (!snap.exists()) {
          setError("We couldn't find your profile.");
          setLoading(false);
          return;
        }

        const data = snap.data();
        const loaded = { ...DEFAULT_SETTINGS, ...(data.settings ?? {}) };

        setProfile({ uid: user.uid, username: data.username ?? "", bio: data.bio ?? "", photo: data.photo || data.avatar || user.photoURL || "" });
        settingsRef.current = loaded;
        setSettings(loaded);
        setLoading(false);
      } catch (err) {
        console.error("Failed to load profile:", err);
        if (!cancelled) {
          setError("Unable to load your profile. Please try again.");
          setLoading(false);
        }
      }
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [router]);

  // ---------- photo ----------
  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // lets the user pick the same file again later
    if (!file || !profile || uploading) return;

    setPhotoError(null);

    try {
      validateImage(file);
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : "Invalid image.");
      return;
    }

    setUploading(true);
    try {
      const url = await uploadImage(file);
      await updateDoc(doc(db, "users", profile.uid), { photo: url });
      setProfile((current) => (current ? { ...current, photo: url } : current));
    } catch (err) {
      console.error("Failed to update photo:", err);
      setPhotoError(err instanceof Error ? err.message : "Unable to update your photo. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  // ---------- bio ----------
  const startEditingBio = () => {
    if (!profile) return;
    setBioDraft(profile.bio);
    setBioError(null);
    setEditingBio(true);
  };

  const cancelEditingBio = () => {
    setEditingBio(false);
    setBioError(null);
  };

  const saveBio = async () => {
    if (!profile || savingBio) return;

    const trimmed = bioDraft.trim();
    if (trimmed.length > BIO_MAX) {
      setBioError(`Your bio cannot exceed ${BIO_MAX} characters.`);
      return;
    }

    if (trimmed === profile.bio) {
      setEditingBio(false);
      return;
    }

    setSavingBio(true);
    setBioError(null);
    try {
      await updateDoc(doc(db, "users", profile.uid), { bio: trimmed });
      setProfile((current) => (current ? { ...current, bio: trimmed } : current));
      setEditingBio(false);
    } catch (err) {
      console.error("Failed to save bio:", err);
      setBioError("Unable to save your bio. Please try again.");
    } finally {
      setSavingBio(false);
    }
  };

  // ---------- notifications ----------
  const toggle = async (key: keyof Settings) => {
    if (!profile) return;

    const previous = settingsRef.current;
    const next = { ...previous, [key]: !previous[key] };

    settingsRef.current = next;
    setSettings(next); // optimistic update
    setSettingsError(null);

    try {
      await updateDoc(doc(db, "users", profile.uid), { settings: next });
    } catch (err) {
      console.error("Failed to save settings:", err);
      // roll back only this key so a quick second toggle isn't overwritten
      const rolledBack = { ...settingsRef.current, [key]: previous[key] };
      settingsRef.current = rolledBack;
      setSettings(rolledBack);
      setSettingsError("Couldn't save that change. Please try again.");
    }
  };

  // ---------- logout ----------
  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await signOut(auth);
      router.replace("/get-link");
    } catch (err) {
      console.error("Failed to log out:", err);
      setLoggingOut(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#130F25] via-[#1D1738] to-[#211743] px-4 py-8 text-[#F8F7FC] antialiased sm:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-9">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Settings</h1>
          <p className="mt-2 text-sm text-[#A49BBE]">Manage your account and preferences.</p>
        </div>

        <div className="grid gap-8 md:grid-cols-[220px_minmax(0,1fr)]">
          <aside className="space-y-1">
            {sections.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveSection(id)}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${activeSection === id ? "bg-[#7957F5]/15 text-[#C4B5FD]" : "text-[#A49BBE] hover:bg-white/[0.04] hover:text-white"}`}>
                <Icon fontSize="small" />
                {label}
                {activeSection === id && <ChevronRight className="ml-auto" fontSize="small" />}
              </button>
            ))}

            <button onClick={handleLogout} disabled={loggingOut} className="mt-4 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-red-300 transition hover:bg-red-400/10 disabled:opacity-50">
              <LogoutOutlined fontSize="small" />
              {loggingOut ? "Logging out..." : "Log out"}
            </button>
          </aside>

          <div className="min-w-0">
            {loading ? (
              <div className="space-y-4" aria-busy="true">
                <div className="h-6 w-40 animate-pulse rounded bg-white/[0.06]" />
                <div className="h-72 animate-pulse rounded-2xl bg-white/[0.06]" />
              </div>
            ) : error || !profile ? (
              <div className="rounded-2xl border border-red-400/30 bg-red-400/10 px-6 py-8 text-center text-sm text-red-200">{error ?? "Something went wrong."}</div>
            ) : (
              <>
                {activeSection === "account" && (
                  <section>
                    <SectionHeading title="Your profile" description="Here's how your profile appears to others." />

                    <Card>
                      <div className="flex flex-wrap items-center gap-4 py-6">
                        <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-gradient-to-br from-[#7957F5] to-[#633DDE] text-2xl font-bold text-white">
                          {profile.photo ? <img src={profile.photo} alt="Profile" className="h-full w-full object-cover" /> : profile.username.charAt(0).toUpperCase()}
                          {uploading && (
                            <span className="absolute inset-0 flex items-center justify-center bg-black/50">
                              <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                            </span>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-white">Profile picture</p>
                          <p className="mt-1 text-xs text-[#A49BBE]">Update your profile photo.</p>
                        </div>

                        <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handlePhotoChange} />
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={uploading}
                          className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-50">
                          <CameraAltOutlined fontSize="small" />
                          {uploading ? "Uploading..." : "Change photo"}
                        </button>

                        {photoError && (
                          <p role="alert" className="w-full text-xs font-medium text-red-300">
                            {photoError}
                          </p>
                        )}
                      </div>

                      <div className="border-t border-white/[0.07] py-5">
                        <p className="mb-2 text-xs font-medium text-[#A49BBE]">Username</p>
                        <p className="text-sm font-semibold text-white">@{profile.username}</p>
                      </div>

                      <div className="border-t border-white/[0.07] py-5">
                        <div className="mb-2 flex items-center justify-between">
                          <p className="text-xs font-medium text-[#A49BBE]">Bio</p>
                          {!editingBio && (
                            <button type="button" onClick={startEditingBio} className="text-xs font-semibold text-[#C4B5FD] transition hover:text-white">
                              {profile.bio ? "Edit" : "Add bio"}
                            </button>
                          )}
                        </div>

                        {editingBio ? (
                          <div className="flex flex-col gap-3">
                            <textarea
                              value={bioDraft}
                              onChange={(e) => {
                                setBioDraft(e.target.value);
                                setBioError(null);
                              }}
                              maxLength={BIO_MAX}
                              rows={3}
                              autoFocus
                              placeholder="Ask me anything anonymously!"
                              className="w-full resize-none rounded-xl border border-white/10 bg-white/[0.05] p-3 text-sm leading-relaxed text-white placeholder:text-[#A49BBE] focus:border-[#7957F5] focus:outline-none focus:ring-2 focus:ring-[#7957F5]/30"
                            />
                            <div className="flex items-center justify-between gap-3">
                              <span className="text-[11px] font-semibold text-[#A49BBE]">
                                {bioDraft.length}/{BIO_MAX}
                              </span>
                              <div className="flex items-center gap-2">
                                <button type="button" onClick={cancelEditingBio} disabled={savingBio} className="rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/[0.06] disabled:opacity-50">
                                  Cancel
                                </button>
                                <button type="button" onClick={saveBio} disabled={savingBio} className="rounded-lg bg-[#7957F5] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#6845E8] disabled:opacity-50">
                                  {savingBio ? "Saving..." : "Save"}
                                </button>
                              </div>
                            </div>
                            {bioError && (
                              <p role="alert" className="text-xs font-medium text-red-300">
                                {bioError}
                              </p>
                            )}
                          </div>
                        ) : profile.bio ? (
                          <p className="text-sm leading-relaxed text-white">{profile.bio}</p>
                        ) : (
                          <p className="text-sm text-[#A49BBE]">You haven&apos;t added a bio yet.</p>
                        )}
                      </div>
                    </Card>
                  </section>
                )}

                {activeSection === "notifications" && (
                  <section>
                    <SectionHeading title="Notifications" description="Choose what you want to hear about." />
                    <Card>
                      <Toggle label="New message alerts" description="Get notified when someone sends you a message." checked={settings.newMessageAlerts} onChange={() => toggle("newMessageAlerts")} />
                      <Toggle label="Weekly summary" description="Get a weekly overview of your messages and activity." checked={settings.weeklySummary} onChange={() => toggle("weeklySummary")} />
                    </Card>
                    {settingsError && (
                      <p role="alert" className="-mt-16 mb-20 text-xs font-medium text-red-300">
                        {settingsError}
                      </p>
                    )}
                  </section>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
