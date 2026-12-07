import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const { username } = await params;
  const cleanUsername = decodeURIComponent(username).replace(/^@/, "");

  return {
    title: `Send an anonymous message to @${cleanUsername} | Unspkn`,
    description: `Say what's on your mind. Send an anonymous message to @${cleanUsername} on Unspkn.`,
    openGraph: { title: `Send an anonymous message to @${cleanUsername}`, description: "Say what's on your mind. Your identity stays hidden.", type: "website", siteName: "Unspkn" },
    twitter: { card: "summary_large_image", title: `Send an anonymous message to @${cleanUsername}`, description: "Your identity stays hidden. Send a secret message on Unspkn." },
  };
}

export default function UserLinkLayout({ children }: { children: React.ReactNode }) {
  return children;
}
