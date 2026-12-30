import React from "react";
import { AbsoluteFill, Audio, Sequence, useCurrentFrame, useVideoConfig, interpolate, spring, Easing, staticFile } from "remotion";
import { Video } from "@remotion/media";
import { Plate } from "./Plate";
import { Stage, Screen, DrawnScreen, geom } from "./Stage";
import { Feed } from "./Feed";
import { Caption } from "./Caption";
import { EndCard } from "./EndCard";
import { COLORS, FONT, sec } from "./theme";
import { SHORT_S1, Locale } from "./strings";
import { clipSrc } from "./Promo";

/* S1 -- "Page 12". Phase 18's first short, a story rather than a feature list
   (owner, 2026-12-30): a late night lost to the feed, the book left where it
   was, the same reflex the next day meeting the nudge, and what twenty minutes
   a day adds up to. Told to the viewer, never about an invented user.

   Section 27 binds it exactly as it binds the promo: the footage is never
   zoomed or panned, the device is the promo's vertical geometry (measured so
   every call to action clears the platform's bottom fifth), the feed is drawn,
   and every word is in strings.ts. */

export const S1_WIDTH = 1080;
export const S1_HEIGHT = 1920;

/* The promo's vertical device, unchanged: K and the top were tuned there so
   "Start reading" and the escape hatch land above 1536. */
const K = 1.22;
const G = geom(K);
const PHONE_LEFT = (S1_WIDTH - G.w) / 2;
const PHONE_TOP = 410;
const CAP_TOP = 120;
const CAP_SIZE = 64;

/* The edit, in seconds. One list, so a retime is one change. */
const T = {
  late: [0, 2.9],
  late2: [2.9, 5.6],
  book: [5.6, 9.2],
  reflex: [9.2, 11.8],
  nudge: [11.8, 15.8],    // 01_nudge at 0.8x: 3.2s of footage over 4.0s
  reading: [15.8, 19.6],
  unlock: [19.6, 22.8],
  shelf: [22.8, 28.0],
  end: [28.0, 31.2],
} as const;
export const S1_FRAMES = sec(T.end[1]);
const BLEND = 12;

const at = (k: keyof typeof T) => sec(T[k][0]);
const len = (k: keyof typeof T) => sec(T[k][1] - T[k][0]);

const Fade: React.FC<{ children: React.ReactNode; out?: boolean }> = ({ children, out = true }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const o = interpolate(
    frame,
    out ? [0, BLEND, durationInFrames - BLEND, durationInFrames] : [0, BLEND],
    out ? [0, 1, 1, 0] : [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

/* ---------- the book left on page 12 ---------- */
const Book: React.FC<{ label: string }> = ({ label }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rise = spring({ frame, fps, config: { damping: 200, mass: 0.8 } });
  /* The ribbon settles last: it is the detail the caption is about. */
  const ribbon = spring({ frame: frame - 14, fps, config: { damping: 16, mass: 0.6 } });
  const W = 440, H = 620;
  return (
    <div
      style={{
        position: "absolute",
        left: (S1_WIDTH - W) / 2,
        top: 760,
        width: W,
        height: H,
        opacity: interpolate(rise, [0, 0.5], [0, 1], { extrapolateRight: "clamp" }),
        translate: `0 ${interpolate(rise, [0, 1], [40, 0])}px`,
      }}
    >
      <div style={{ position: "absolute", inset: -30, borderRadius: 20, background: "#000", opacity: 0.5, filter: "blur(40px)", translate: "10px 26px" }} />
      {/* page block, peeking past the cover */}
      <div style={{ position: "absolute", left: 14, top: 10, right: -10, bottom: 10, borderRadius: 4, background: "#d9d2c4" }} />
      {/* cover */}
      <div style={{ position: "absolute", inset: 0, borderRadius: 4, background: "#2b241d", border: "2px solid #3a3129", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 34, background: COLORS.accent2, opacity: 0.85 }} />
        <div style={{ position: "absolute", left: 92, right: 56, top: 120, height: 10, borderRadius: 3, background: COLORS.accent, opacity: 0.9 }} />
        <div style={{ position: "absolute", left: 92, right: 120, top: 148, height: 10, borderRadius: 3, background: COLORS.accent, opacity: 0.55 }} />
        <div style={{ position: "absolute", left: 92, width: 120, bottom: 90, height: 7, borderRadius: 3, background: COLORS.cream, opacity: 0.3 }} />
      </div>
      {/* the ribbon, hanging out of the bottom at page 12 */}
      <div
        style={{
          position: "absolute",
          left: 300,
          top: H - 20,
          width: 30,
          height: interpolate(ribbon, [0, 1], [0, 150]),
          background: COLORS.accent,
          clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 88%, 0 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 348,
          top: H + 64,
          fontFamily: FONT,
          fontWeight: 500,
          fontSize: 34,
          color: COLORS.cream,
          opacity: interpolate(ribbon, [0.6, 1], [0, 0.85], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {label}
      </div>
    </div>
  );
};

/* ---------- the reflex: a thumb finds a tile ---------- */
const HomeGrid: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const COLS = 4, ROWS = 5, TARGET = 9;
  const tile = 92, gap = 40;
  const gridW = COLS * tile + (COLS - 1) * gap;
  const left0 = (G.screenW - gridW) / 2;
  const top0 = 190;
  const tx = left0 + (TARGET % COLS) * (tile + gap) + tile / 2;
  const ty = top0 + Math.floor(TARGET / COLS) * (tile + gap * 1.5) + tile / 2;

  /* No looking: the thumb is already on its way when the screen appears,
     which is the reflex the caption names. */
  const travel = interpolate(frame, [4, 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.4, 0, 0.2, 1) });
  const press = spring({ frame: frame - 42, fps, config: { damping: 14, mass: 0.4 }, durationInFrames: 16 });
  const ring = interpolate(frame, [42, 66], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fx = interpolate(travel, [0, 1], [G.screenW * 0.7, tx]);
  const fy = interpolate(travel, [0, 1], [G.screenH + 80, ty]);

  return (
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #1b1712 0%, #0f0d0b 100%)" }}>
      {Array.from({ length: COLS * ROWS }, (_, i) => {
        const r = Math.floor(i / COLS), c = i % COLS;
        const isT = i === TARGET;
        return (
          <div key={i} style={{ position: "absolute", left: left0 + c * (tile + gap), top: top0 + r * (tile + gap * 1.5) }}>
            <div
              style={{
                width: tile,
                height: tile,
                borderRadius: 24,
                background: isT ? "#4a3d55" : ["#2c2f36", "#33302b", "#2b332e", "#35303a"][i % 4],
                scale: isT ? `${1 - press * 0.1 + Math.max(0, press - 1) * 0.1}` : "1",
              }}
            />
            <div style={{ width: tile * 0.7, height: 7, borderRadius: 3, margin: "12px auto 0", background: "#2a2a2a" }} />
          </div>
        );
      })}
      <div
        style={{
          position: "absolute",
          left: tx - 70 * ring,
          top: ty - 70 * ring,
          width: 140 * ring,
          height: 140 * ring,
          borderRadius: "50%",
          border: `3px solid ${COLORS.cream}`,
          opacity: (1 - ring) * 0.6,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: fx - 46,
          top: fy - 46,
          width: 92,
          height: 92,
          borderRadius: "50%",
          background: COLORS.cream,
          opacity: interpolate(frame, [42, 54], [0.32, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          filter: "blur(2px)",
        }}
      />
    </div>
  );
};

/* ---------- twenty minutes a day: the shelf fills ---------- */
const SPINES = Array.from({ length: 21 }, (_, i) => ({
  h: 190 + ((i * 37) % 80),
  w: 30 + ((i * 13) % 14),
  c: [COLORS.accent, COLORS.accent2, COLORS.cream, COLORS.textMuted][(i * 3) % 4],
  o: 0.62 + ((i * 7) % 4) * 0.1,
}));

const Shelf: React.FC<{ footnote: string }> = ({ footnote }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const total = SPINES.reduce((n, s) => n + s.w + 5, -5);
  const left0 = (S1_WIDTH - total) / 2;
  const BASE = 1230;
  /* A year, compressed: the spines arrive steadily across most of the beat. */
  const step = (durationInFrames * 0.55) / SPINES.length;
  let x = left0;
  return (
    <>
      {SPINES.map((s, i) => {
        const p = spring({ frame: frame - 8 - i * step, fps, config: { damping: 15, mass: 0.5 }, durationInFrames: 22 });
        const el = (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: BASE - s.h,
              width: s.w,
              height: s.h,
              borderRadius: 3,
              background: s.c,
              opacity: s.o * interpolate(p, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }),
              translate: `0 ${interpolate(p, [0, 1], [-60, 0])}px`,
            }}
          />
        );
        x += s.w + 5;
        return el;
      })}
      <div style={{ position: "absolute", left: left0 - 30, width: total + 60, top: BASE, height: 10, borderRadius: 3, background: "#3a3129" }} />
      <div
        style={{
          position: "absolute",
          left: 90,
          right: 90,
          top: BASE + 64,
          textAlign: "center",
          fontFamily: FONT,
          fontSize: 27,
          fontWeight: 500,
          lineHeight: 1.4,
          color: COLORS.cream,
          opacity: interpolate(frame, [20, 40], [0, 0.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        {footnote}
      </div>
    </>
  );
};

const Bed: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  return (
    <Audio
      src={staticFile("audio/bed.m4a")}
      volume={(f) =>
        interpolate(f, [0, 24, durationInFrames - 60, durationInFrames - 4], [0, 1, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      }
    />
  );
};

const Cap: React.FC<{ from: number; dur: number; text: string; top?: number; size?: number }> = ({ from, dur, text, top = CAP_TOP, size = CAP_SIZE }) => (
  <Sequence from={from} durationInFrames={dur}>
    <Caption text={text} align="center" top={top} size={size} exitAt={12} />
  </Sequence>
);

export const ShortS1: React.FC<{ locale?: Locale }> = ({ locale = "en" }) => {
  const S = SHORT_S1[locale];
  const phoneFrom = at("reflex");
  const phoneLen = sec(T.unlock[1]) - phoneFrom;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0d0d0d" }}>
      <Bed />
      <Plate portrait />

      {/* 1. late night: the feed, and the minutes */}
      <Sequence durationInFrames={sec(T.late2[1]) + BLEND}>
        <Fade>
          <Stage k={K} left={PHONE_LEFT} top={PHONE_TOP}>
            <DrawnScreen k={K}>
              <Feed />
            </DrawnScreen>
          </Stage>
        </Fade>
      </Sequence>
      <Cap from={at("late")} dur={len("late")} text={S.late} />
      <Cap from={at("late2")} dur={len("late2")} text={S.late2} />

      {/* 2. the book, where it was left */}
      <Sequence from={at("book")} durationInFrames={len("book")}>
        <Fade>
          <Book label={S.bookPage} />
        </Fade>
      </Sequence>
      <Cap from={at("book")} dur={len("book")} text={S.book} top={330} size={68} />

      {/* 3-6. the next day: one device, held still, through the reflex, the
          nudge, the reading and the unlock */}
      <Sequence from={phoneFrom} durationInFrames={phoneLen + BLEND}>
        <Fade>
          <Stage k={K} left={PHONE_LEFT} top={PHONE_TOP}>
            <Sequence durationInFrames={len("reflex") + 10}>
              <DrawnScreen k={K}>
                <HomeGrid />
              </DrawnScreen>
            </Sequence>
            <Sequence from={at("nudge") - phoneFrom} durationInFrames={len("nudge") + 10}>
              <Screen fadeIn={8}>
                <Video src={staticFile(clipSrc(locale, "01_nudge.mp4"))} muted playbackRate={0.8} style={{ position: "absolute", inset: 0, width: "100%" }} />
              </Screen>
            </Sequence>
            <Sequence from={at("reading") - phoneFrom} durationInFrames={len("reading") + 10}>
              <Screen>
                <Video src={staticFile(clipSrc(locale, "02_reading.mp4"))} muted style={{ position: "absolute", inset: 0, width: "100%" }} />
              </Screen>
            </Sequence>
            <Sequence from={at("unlock") - phoneFrom} durationInFrames={len("unlock")}>
              <Screen>
                <Video src={staticFile(clipSrc(locale, "03_unlock.mp4"))} muted style={{ position: "absolute", inset: 0, width: "100%" }} />
              </Screen>
            </Sequence>
          </Stage>
        </Fade>
      </Sequence>
      <Cap from={at("reflex")} dur={len("reflex")} text={S.reflex} />
      <Cap from={at("nudge")} dur={sec(1.8)} text={S.question} />
      <Cap from={at("nudge") + sec(1.8)} dur={len("nudge") - sec(1.8)} text={S.choice} size={58} />
      <Cap from={at("reading")} dur={len("reading")} text={S.pages} />
      <Cap from={at("unlock")} dur={len("unlock")} text={S.still} size={58} />

      {/* 7. what twenty minutes a day adds up to */}
      <Sequence from={at("shelf")} durationInFrames={len("shelf")}>
        <Fade>
          <Shelf footnote={S.footnote} />
        </Fade>
      </Sequence>
      <Cap from={at("shelf")} dur={sec(2.5)} text={S.twenty} top={560} size={72} />
      <Cap from={at("shelf") + sec(2.5)} dur={len("shelf") - sec(2.5)} text={S.books} top={560} size={72} />

      {/* 8. the card */}
      <Sequence from={at("end")} durationInFrames={len("end")}>
        <Fade out={false}>
          <EndCard portrait locale={locale} />
        </Fade>
      </Sequence>
    </AbsoluteFill>
  );
};
