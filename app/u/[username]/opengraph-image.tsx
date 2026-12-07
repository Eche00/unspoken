import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Send an anonymous message with Unspkn";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const cleanUsername = decodeURIComponent(username).replace(/^@/, "");

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "65px 75px",
        background: "linear-gradient(135deg, #130F25 0%, #1D1738 55%, #633DDE 100%)",
        color: "#F8F7FC",
        fontFamily: "Arial",
      }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 34, fontWeight: 800, letterSpacing: 3 }}>UNSPKN</span>
        <span style={{ fontSize: 20, color: "#D8C6FF" }}>YOUR SPACE. YOUR RULES.</span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
        <div
          style={{
            width: 105,
            height: 105,
            borderRadius: 100,
            background: "linear-gradient(135deg, #A78BFA, #633DDE)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 48,
            fontWeight: 700,
            color: "white",
            marginBottom: 28,
            border: "5px solid rgba(255,255,255,0.2)",
          }}>
          {cleanUsername.charAt(0).toUpperCase()}
        </div>

        <span style={{ fontSize: 22, color: "#C4B2FF", letterSpacing: 5, marginBottom: 18 }}>A MESSAGE JUST FOR YOU</span>

        <div style={{ fontSize: 55, fontWeight: 800, lineHeight: 1.2 }}>Send an anonymous</div>
        <div style={{ fontSize: 55, fontWeight: 800, lineHeight: 1.2 }}>message to @{cleanUsername}</div>

        <p style={{ fontSize: 25, color: "#DED6F5", marginTop: 22 }}>Say what's on your mind. Your identity stays hidden.</p>
      </div>

      <div style={{ display: "flex", justifyContent: "center", fontSize: 20, color: "#D8C6FF" }}>unspoken.link/u/{cleanUsername}</div>
    </div>,
    { ...size },
  );
}
