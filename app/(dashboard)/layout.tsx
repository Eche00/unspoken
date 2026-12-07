"use client";

import React, { Suspense, useEffect, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import Header from "./Header";
import Navigation from "./Navigation";
import Loader from "@/components/Loader";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);

      if (!currentUser) router.replace("/get-link");
    });

    return () => unsubscribe();
  }, [router]);

  if (loading || !user) {
    return <Loader />;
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
