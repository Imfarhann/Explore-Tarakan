import { ImageResponse } from "next/og";
import enMessages from "../../../messages/en.json";
import idMessages from "../../../messages/id.json";

export const alt = "ExploreTarakan travel guide";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const messages = locale === "en" ? enMessages : idMessages;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#FFF8EC",
          padding: 72,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 76,
              height: 76,
              borderRadius: 9999,
              backgroundColor: "#1F5E3B",
              color: "#FFF8EC",
              fontSize: 44,
              fontWeight: 700,
            }}
          >
            E
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 46,
              fontWeight: 700,
              color: "#1F5E3B",
              letterSpacing: -1,
            }}
          >
            {messages.Nav.brand}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: 72,
              fontWeight: 700,
              lineHeight: 1.1,
              color: "#1B2A22",
              maxWidth: 980,
            }}
          >
            {messages.Home.badge}
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 28,
              fontSize: 30,
              lineHeight: 1.35,
              color: "#1B2A22",
              opacity: 0.72,
              maxWidth: 940,
            }}
          >
            {messages.Metadata.description}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            width: "100%",
            height: 14,
            borderRadius: 9999,
            overflow: "hidden",
          }}
        >
          <div style={{ flex: 1, backgroundColor: "#1F5E3B" }} />
          <div style={{ flex: 1, backgroundColor: "#7BB661" }} />
          <div style={{ flex: 1, backgroundColor: "#F28C28" }} />
        </div>
      </div>
    ),
    { ...size },
  );
}
