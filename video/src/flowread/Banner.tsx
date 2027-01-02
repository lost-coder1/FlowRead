import { AbsoluteFill, Img, staticFile } from "remotion";
import { COLORS, FONT } from "./theme";
import { BANNER } from "./strings";

/* The YouTube channel banner, rendered as a still.
   YouTube shows the full 2560x1440 only on TV; a phone shows the middle
   1546x423 strip, and the part every device shows is 1235x338. Everything
   that must be read sits inside that smallest box; the rest is the listing's
   own plate, so the banner and the store page are one picture. */
export const BANNER_W = 2560;
export const BANNER_H = 1440;
const SAFE_W = 1235;
const SAFE_H = 338;

export const Banner: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#2a1f14" }}>
    <Img
      src={staticFile("plate-landscape.png")}
      style={{ width: "100%", height: "100%", objectFit: "cover", position: "absolute" }}
    />
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(60% 40% at 50% 50%, rgba(13,13,13,0.35) 0%, rgba(13,13,13,0) 70%), radial-gradient(130% 90% at 50% 50%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.45) 100%)",
      }}
    />
    <div
      style={{
        position: "absolute",
        left: (BANNER_W - SAFE_W) / 2,
        top: (BANNER_H - SAFE_H) / 2,
        width: SAFE_W,
        height: SAFE_H,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 18,
        fontFamily: FONT,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <Img src={staticFile("icon.png")} style={{ width: 104, height: 104, borderRadius: 22 }} />
        <div style={{ fontWeight: 700, fontSize: 92, letterSpacing: "-0.02em", lineHeight: 1 }}>
          <span style={{ color: COLORS.white }}>Flow</span>
          <span style={{ color: COLORS.accent }}>Read</span>
        </div>
      </div>
      <div style={{ fontWeight: 600, fontSize: 54, color: COLORS.cream, lineHeight: 1.15 }}>
        {BANNER.tagline}
      </div>
      <div style={{ fontWeight: 500, fontSize: 30, color: "rgba(232,228,220,0.78)", lineHeight: 1.2 }}>
        {BANNER.sub}
      </div>
      <div
        style={{
          fontWeight: 600,
          fontSize: 24,
          color: COLORS.accent,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          marginTop: 4,
        }}
      >
        {BANNER.store}
      </div>
    </div>
  </AbsoluteFill>
);
