"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { NotificationsNone, LockOutlined, ChevronRight, CameraAltOutlined, Check, Person } from "@mui/icons-material";

const sections = [
  { id: "account", label: "Account", icon: Person },
  { id: "notifications", label: "Notifications", icon: NotificationsNone },
  { id: "privacy", label: "Privacy", icon: LockOutlined },
];

export default function SettingsPage() {
  const router = useRouter();
  const [activeSection, setActiveSection] = useState("account");
  const [settings, setSettings] = useState({ newMessageAlerts: true, weeklySummary: false });

  const toggle = (key: keyof typeof settings) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const Toggle = ({ label, description, setting }: { label: string; description: string; setting: keyof typeof settings }) => (
    <div className="flex items-center justify-between gap-5 border-b border-white/[0.07] py-5 last:border-0">
      <div>
        <p className="text-sm font-semibold text-white">{label}</p>
        <p className="mt-1 text-xs leading-relaxed text-[#A49BBE]">{description}</p>
      </div>
      <button type="button" onClick={() => toggle(setting)} aria-label={`Toggle ${label}`} aria-pressed={settings[setting]} className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${settings[setting] ? "bg-[#7957F5]" : "bg-white/15"}`}>
        <span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all ${settings[setting] ? "left-6" : "left-1"}`} />
      </button>
    </div>
  );

  const SectionHeading = ({ title, description }: { title: string; description: string }) => (
    <div className="mb-6">
      <h2 className="text-lg font-bold text-white">{title}</h2>
      <p className="mt-1 text-sm text-[#A49BBE]">{description}</p>
    </div>
  );

  const Card = ({ children }: { children: React.ReactNode }) => <div className="rounded-2xl border border-white/[0.08] bg-[#1D1738]/60 px-5 sm:px-6 mb-20">{children}</div>;

  // replace these with your actual user profile values
  const profile = { username: "@your_username", bio: "Your profile bio will appear here.", phrase: "Your personal phrase will appear here.", photo: "" };

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#130F25] via-[#1D1738] to-[#211743] px-4 py-8 text-[#F8F7FC] antialiased sm:px-8 ">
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
                onClick={() => (id === "privacy" ? router.push("/privacy") : setActiveSection(id))}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${activeSection === id ? "bg-[#7957F5]/15 text-[#C4B5FD]" : "text-[#A49BBE] hover:bg-white/[0.04] hover:text-white"}`}>
                <Icon fontSize="small" />
                {label}
                {activeSection === id && <ChevronRight className="ml-auto" fontSize="small" />}
              </button>
            ))}
          </aside>

          <div className="min-w-0">
            {activeSection === "account" && (
              <section>
                <SectionHeading title="Your profile" description="Here's how your profile appears to others." />

                <Card>
                  <div className="flex flex-wrap items-center gap-4 py-6">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-gradient-to-br from-[#7957F5] to-[#633DDE] text-2xl font-bold text-white">
                      {profile.photo ? <img src={profile.photo} alt="Profile" className="h-full w-full object-cover" /> : profile.username.charAt(1).toUpperCase()}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-white">Profile picture</p>
                      <p className="mt-1 text-xs text-[#A49BBE]">Update your profile photo.</p>
                    </div>

                    <button type="button" className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/[0.06]">
                      <CameraAltOutlined fontSize="small" />
                      Change photo
                    </button>
                  </div>

                  <div className="border-t border-white/[0.07] py-5">
                    <p className="mb-2 text-xs font-medium text-[#A49BBE]">Username</p>
                    <p className="text-sm font-semibold text-white">{profile.username}</p>
                  </div>

                  {profile.bio && (
                    <div className="border-t border-white/[0.07] py-5">
                      <p className="mb-2 text-xs font-medium text-[#A49BBE]">Bio</p>
                      <p className="text-sm leading-relaxed text-white">{profile.bio}</p>
                    </div>
                  )}

                  {profile.phrase && (
                    <div className="border-t border-white/[0.07] py-5">
                      <p className="mb-2 text-xs font-medium text-[#A49BBE]">Your phrase</p>
                      <p className="text-sm leading-relaxed text-white">{profile.phrase}</p>
                    </div>
                  )}
                </Card>
              </section>
            )}

            {activeSection === "notifications" && (
              <section>
                <SectionHeading title="Notifications" description="Choose what you want to hear about." />
                <Card>
                  <Toggle label="New message alerts" description="Get notified when someone sends you a message." setting="newMessageAlerts" />
                  <Toggle label="Weekly summary" description="Get a weekly overview of your messages and activity." setting="weeklySummary" />
                </Card>
              </section>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
