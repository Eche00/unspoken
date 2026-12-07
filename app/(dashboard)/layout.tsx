import React from "react";
import { Suspense } from "react";
import Header from "./Header";
import Navigation from "./Navigation";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <section className="min-h-full flex flex-col">
      <div className=" bg-gradient-to-b from-[#130F25] via-[#1D1738] to-[#633DDE] min-h-screen font-[Inter,sans-serif] antialiased">
        <Header />
        <Suspense fallback={null}>
          {children}
          <Navigation />
        </Suspense>
      </div>
    </section>
  );
}
