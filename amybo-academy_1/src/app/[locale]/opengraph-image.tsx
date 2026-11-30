import { ImageResponse } from "next/og";

export const alt = "AMYBO Academy — Mastering Google & AI in Amharic";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Social sharing preview (Facebook, Telegram, WhatsApp, X, LinkedIn).
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "radial-gradient(circle at 85% 10%, #1f5cf0 0%, #0a1a48 40%, #050b1f 75%)",
          color: "white",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 84,
              height: 84,
              borderRadius: 22,
              background: "#071232",
              border: "2px solid #3b78ff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 52,
              fontWeight: 700,
              color: "#5CC8FF",
            }}
          >
            A
          </div>
          <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: -1 }}>AMYBO Academy</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 84, fontWeight: 700, lineHeight: 1.05, letterSpacing: -3, maxWidth: 950 }}>
            Mastering Google &amp; AI in Amharic.
          </div>
          <div style={{ marginTop: 28, fontSize: 32, color: "#a9b6d6" }}>
            Tutorials · Videos · AI news · Learning resources
          </div>
        </div>
      </div>
    ),
    size,
  );
}
