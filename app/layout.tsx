import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://unspoken.link"),
  title: "Unspkn — Say What You Can't Say Openly",
  description: "Your space for honest, anonymous conversations.",
  icons: { icon: "/favicon.ico", apple: "/apple-touch-icon.png" },
  openGraph: { title: "Unspkn — Say What You Can't Say Openly", description: "Your space for honest, anonymous conversations.", siteName: "Unspkn", type: "website", images: ["/og-image.png"] },
  twitter: { card: "summary_large_image", title: "Unspkn — Say What You Can't Say Openly", description: "Your space for honest, anonymous conversations.", images: ["/og-image.png"] },
};
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased scroll-smooth scroll-pt-2.5`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
