import Footer from "@/components/Footer";
import Header from "@/components/Header";
import React from "react";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <body className="min-h-full flex flex-col">
      <Header />
      {children}
      <Footer />
    </body>
  );
}
