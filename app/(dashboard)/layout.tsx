"use client";

import React, { Suspense, useEffect, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import Header from "./Header";
import Navigation from "./Navigation";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);

      if (!currentUser) router.replace("/login");
    });

    return () => unsubscribe();
  }, [router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-[#130F25] flex items-center justify-center">
        <div className="h-7 w-7 border-2 border-white/20 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <section className="min-h-full flex flex-col">
      <div className="bg-gradient-to-b from-[#130F25] via-[#1D1738] to-[#633DDE] min-h-screen font-[Inter,sans-serif] antialiased">
        <Header />
        <Suspense fallback={null}>
          {children}
          <Navigation />
        </Suspense>
      </div>
    </section>
  );
}
