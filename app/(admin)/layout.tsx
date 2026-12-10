"use client";

import React, { Suspense, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { useRouter } from "next/navigation";
import { auth } from "@/lib/firebase";
import Loader from "@/components/Loader";
import Sidebar from "./Sidebar";
import Header from "./Header";
import Navigation from "./Navigation";
import { getUser } from "@/utils/getUser";

const ADMIN_USERNAME = "eche_codes";
type AccessStatus = "checking" | "allowed" | "denied";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [status, setStatus] = useState<AccessStatus>("checking");

  useEffect(() => {
    let active = true;

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      // not signed in → send to sign-up / get-link
      if (!firebaseUser) {
        if (active) setStatus("denied");
        router.replace("/get-link");
        return;
      }

      // signed in → load the profile and check the username
      try {
        const profile = await getUser();
        if (!active) return;

        if (profile?.username?.toLowerCase() === ADMIN_USERNAME) {
          setStatus("allowed");
        } else {
          setStatus("denied");
          router.replace("/dashboard");
        }
      } catch (err) {
        console.error("Admin access check failed:", err);
        if (!active) return;
        setStatus("denied");
        router.replace("/dashboard");
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [router]);

  // never render admin UI until access is confirmed
  if (status !== "allowed") return <Loader />;

  return (
    <section className="flex min-h-full">
      <Sidebar />
      <div className="flex min-h-screen w-full flex-col font-[Inter,sans-serif] antialiased">
        <Header />
        <Suspense fallback={<Loader />}>{children}</Suspense>
        <Navigation />
      </div>
    </section>
  );
}
