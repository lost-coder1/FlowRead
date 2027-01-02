import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, useCurrentFrame, useVideoConfig, interpolate, spring, Easing, staticFile } from "remotion";
import { Video } from "@remotion/media";
import { Plate } from "./Plate";
import { Stage, Screen, DrawnScreen, geom } from "./Stage";
import { Feed } from "./Feed";
import { Caption } from "./Caption";
import { EndCard } from "./EndCard";
import { COLORS, FONT, sec } from "./theme";
import { SHORT_S1, S1Character } from "./strings";
import { clipSrc } from "./Promo";

/* S1 -- "Page 12" (script: video/scripts/S1-page-12.md). A story, not a
   feature list (owner, 2026-12-30): someone who wants to read more, the
   evening lost to the phone, the fixes that did not stick, and the nudge that
   leaves the choice where it was.

   Two props make the four cuts: the character (the name and pronoun are the
   only difference) and whether the Nudge beat is in.

   The illustrated scenes are generated stills and clips (scripts/runware*.mjs,
   costs in public/scenes/s1/cost.log). Faces are never shown. Section 27.1
   forbids zooming or panning *the app footage*, so the slow push lives only
   on the illustrations; the nudge clip sits in the promo's still, unscaled
   device, with the escape hatch in frame while the caption says the choice
   is theirs (27.2). */

export const S1_WIDTH = 1080;
export const S1_HEIGHT = 1920;

const K = 1.22;
const G = geom(K);
const PHONE_LEFT = (S1_WIDTH - G.w) / 2;
const PHONE_TOP = 410;
const CAP_TOP = 120;
const CAP_SIZE = 62;
const BLEND = 10;
const SUCCESS = "#5a9a6a"; // section 15's --success

/* The edit, in seconds, in order. `nudgeBook` is the one optional beat. */
const BEATS = [
  ["wants", 3],
  ["reach", 4],
  ["scroll", 3],
  ["tried", 5],
  ["reflex", 3],
  ["nudgeBook", 6],
  ["nudge", 6],
  ["reading", 5],
  ["shelf", 3],
  ["end", 4],
] as const;
type Beat = (typeof BEATS)[number][0];
type Span = { from: number; len: number };

const timeline = (withNudgeBook: boolean) => {
  const t: Partial<Record<Beat, Span>> = {};
  let at = 0;
  for (const [k, d] of BEATS) {
    if (k === "nudgeBook" && !withNudgeBook) continue;
    t[k] = { from: sec(at), len: sec(d) };
    at += d;
  }
  return { t: t as Record<Exclude<Beat, "nudgeBook">, Span> & { nudgeBook?: Span }, frames: sec(at) };
};
export const s1Frames = (withNudgeBook: boolean) => timeline(withNudgeBook).frames;

const scene = (f: string) => staticFile(`scenes/s1/${f}`);

/* ---------- illustration layers ---------- */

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

const fill: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" };

/* A still with a slow push: the camera breathing, never a move the eye
   follows. `origin` keeps the subject where the push goes. */
const Still: React.FC<{ src: string; push?: number; origin?: string; dim?: number; blur?: number }> = ({ src, push = 0.06, origin = "50% 50%", dim = 0, blur = 0 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const s = interpolate(frame, [0, durationInFrames], [1, 1 + push], { easing: Easing.inOut(Easing.quad) });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img src={src} style={{ ...fill, scale: `${s + (blur ? 0.06 : 0)}`, transformOrigin: origin, filter: blur ? `blur(${blur}px)` : undefined }} />
      {dim ? <AbsoluteFill style={{ background: "#0d0d0d", opacity: dim }} /> : null}
    </AbsoluteFill>
  );
};

const Clip: React.FC<{ src: string; rate?: number; trimBefore?: number }> = ({ src, rate = 1, trimBefore }) => (
  <AbsoluteFill style={{ overflow: "hidden" }}>
    <Video src={src} muted playbackRate={rate} trimBefore={trimBefore} style={fill} />
  </AbsoluteFill>
);

/* A light that lives: the lamp breathes, the screen flickers. Two sines at
   unrelated periods so it never reads as a loop. */
const Glow: React.FC<{ x: string; y: string; color: string; size: number; base: number; flicker: number }> = ({ x, y, color, size, base, flicker }) => {
  const f = useCurrentFrame();
  const o = base + flicker * (Math.sin(f / 7.3) * 0.6 + Math.sin(f / 2.9) * 0.4);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: size,
        height: size,
        translate: "-50% -50%",
        borderRadius: "50%",
        background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
        opacity: o,
        mixBlendMode: "screen",
      }}
    />
  );
};

/* The captions sit over pictures now, so the top of the frame is darkened
   enough to read them without a box. */
const Scrim: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(13,13,13,0.9) 0%, rgba(13,13,13,0.6) 20%, rgba(13,13,13,0) 38%)" }} />
);

/* ---------- 11:47 to 12:52 ---------- */
const ClockJump: React.FC<{ a: string; b: string }> = ({ a, b }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const mid = Math.round(durationInFrames * 0.5);
  const swap = interpolate(frame, [mid - 4, mid + 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const appear = interpolate(frame, [6, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const style: React.CSSProperties = {
    position: "absolute",
    left: 0,
    right: 0,
    textAlign: "center",
    fontFamily: FONT,
    fontWeight: 300,
    fontSize: 150,
    letterSpacing: 4,
    color: COLORS.cream,
    fontVariantNumeric: "tabular-nums",
    textShadow: "0 4px 40px rgba(0,0,0,0.8)",
  };
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1240, height: 200, opacity: appear * 0.92 }}>
      <div style={{ ...style, opacity: 1 - swap, translate: `0 ${-30 * swap}px` }}>{a}</div>
      <div style={{ ...style, opacity: swap, translate: `0 ${30 * (1 - swap)}px`, color: COLORS.accent }}>{b}</div>
    </div>
  );
};

/* ---------- the fixes that did not stick ---------- */
const COLS = 4;
const TILE = 92;
const GAP = 40;
const TARGET = 9;
const tilePos = (i: number) => {
  const gridW = COLS * TILE + (COLS - 1) * GAP;
  const left0 = (G.screenW - gridW) / 2;
  return { x: left0 + (i % COLS) * (TILE + GAP), y: 190 + Math.floor(i / COLS) * (TILE + GAP * 1.5) };
};

/* The icon wobbles, goes, the screen dims for "two days", and it is back. */
const DeleteGrid: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const wobble = frame < 26 ? Math.sin(frame / 1.6) * 5 : 0;
  const gone = spring({ frame: frame - 26, fps, config: { damping: 200 }, durationInFrames: 10 });
  const night = interpolate(frame, [38, 46, 52, 60], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const back = spring({ frame: frame - 54, fps, config: { damping: 12, mass: 0.5 } });
  const scale = frame < 54 ? 1 - gone : back;
  return (
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #1b1712 0%, #0f0d0b 100%)" }}>
      {Array.from({ length: 20 }, (_, i) => {
        const p = tilePos(i);
        const isT = i === TARGET;
        const o = isT ? Math.min(1, scale * 1.4) : 1;
        return (
          <div key={i} style={{ position: "absolute", left: p.x, top: p.y }}>
            <div
              style={{
                width: TILE,
                height: TILE,
                borderRadius: 24,
                background: isT ? "#4a3d55" : ["#2c2f36", "#33302b", "#2b332e", "#35303a"][i % 4],
                scale: isT ? `${scale}` : "1",
                rotate: isT ? `${wobble}deg` : "0deg",
                opacity: o,
              }}
            />
            <div style={{ width: TILE * 0.7, height: 7, borderRadius: 3, margin: "12px auto 0", background: "#2a2a2a", opacity: o }} />
          </div>
        );
      })}
      <div style={{ position: "absolute", inset: 0, background: "#050505", opacity: night * 0.85 }} />
    </div>
  );
};

/* A switch: on, a thumb, off. The caption names it a blocker. */
const BlockerToggle: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const off = spring({ frame: frame - 34, fps, config: { damping: 18, mass: 0.5 } });
  const press = interpolate(frame, [18, 32, 40, 50], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const W = 300, H = 160;
  const left = (G.screenW - W) / 2, top = G.screenH * 0.42;
  return (
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #1b1712 0%, #0f0d0b 100%)" }}>
      <div
        style={{
          position: "absolute",
          left,
          top,
          width: W,
          height: H,
          borderRadius: 6,
          background: off < 0.5 ? SUCCESS : "#2a2a2a",
          border: "2px solid #3a3632",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 14,
            left: interpolate(off, [0, 1], [W - H + 14, 14]),
            width: H - 28,
            height: H - 28,
            borderRadius: 4,
            background: COLORS.cream,
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: left + W * 0.62 - 50,
          top: top + H / 2 - 50 + (1 - press) * 160,
          width: 100,
          height: 100,
          borderRadius: "50%",
          background: COLORS.cream,
          opacity: press * 0.3,
          filter: "blur(3px)",
        }}
      />
    </div>
  );
};

/* ---------- the book called Nudge: a shape, not its cover ---------- */
const PlainBook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rise = spring({ frame, fps, config: { damping: 200, mass: 0.8 } });
  const W = 400, H = 560;
  return (
    <div
      style={{
        position: "absolute",
        left: (S1_WIDTH - W) / 2,
        top: 900,
        width: W,
        height: H,
        opacity: interpolate(rise, [0, 0.5], [0, 1], { extrapolateRight: "clamp" }),
        translate: `0 ${interpolate(rise, [0, 1], [40, 0])}px`,
      }}
    >
      <div style={{ position: "absolute", inset: -30, borderRadius: 20, background: "#000", opacity: 0.5, filter: "blur(40px)", translate: "10px 26px" }} />
      <div style={{ position: "absolute", left: 14, top: 10, right: -10, bottom: 10, borderRadius: 4, background: "#d9d2c4" }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: 4, background: "#2b241d", border: "2px solid #3a3129", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 30, background: COLORS.accent2, opacity: 0.85 }} />
        <div style={{ position: "absolute", left: 84, right: 56, top: 110, height: 10, borderRadius: 3, background: COLORS.accent, opacity: 0.9 }} />
        <div style={{ position: "absolute", left: 84, right: 120, top: 138, height: 10, borderRadius: 3, background: COLORS.accent, opacity: 0.55 }} />
      </div>
    </div>
  );
};

/* ---------- sound ---------- */
/* The bed is 35s and the A cuts run 42s: played once it simply stopped at
   35s, leaving the last fifth silent (owner, 2026-12-31). So a second pass
   of the track crossfades in over the first one's last three seconds. It
   starts a few seconds into the track, past the quiet intro, so the join is
   level. The master fade-in and fade-out apply over both passes. */
const BED_LEN = sec(35);
const BED_XF = sec(3);
const BED_REENTRY = sec(4);

const Bed: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  const master = (f: number) =>
    interpolate(f, [0, 24, durationInFrames - 60, durationInFrames - 4], [0, 1, 1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  const loops = durationInFrames > BED_LEN - BED_XF;
  const second = BED_LEN - BED_XF;
  return (
    <>
      <Audio
        src={staticFile("audio/bed.m4a")}
        volume={(f) =>
          master(f) *
          (loops ? interpolate(f, [second, BED_LEN], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1)
        }
      />
      {loops ? (
        <Sequence from={second}>
          <Audio
            src={staticFile("audio/bed.m4a")}
            trimBefore={BED_REENTRY}
            volume={(f) =>
              master(f + second) * interpolate(f, [0, BED_XF], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
            }
          />
        </Sequence>
      ) : null}
    </>
  );
};

const Cap: React.FC<{ from: number; dur: number; text: string; top?: number; size?: number }> = ({ from, dur, text, top = CAP_TOP, size = CAP_SIZE }) => (
  <Sequence from={from} durationInFrames={dur}>
    <Caption text={text} align="center" top={top} size={size} exitAt={10} />
  </Sequence>
);

/* Two captions sharing a beat, split at `at` (0..1). */
const Caps2: React.FC<{ b: Span; a: string; c: string; at?: number; top?: number; size?: number }> = ({ b, a, c, at = 0.5, top, size }) => {
  const cut = Math.round(b.len * at);
  return (
    <>
      <Cap from={b.from} dur={cut} text={a} top={top} size={size} />
      <Cap from={b.from + cut} dur={b.len - cut} text={c} top={top} size={size} />
    </>
  );
};

export type ShortS1Props = { character: S1Character; nudgeBook: boolean };

export const ShortS1: React.FC<ShortS1Props> = ({ character, nudgeBook }) => {
  const S = SHORT_S1[character];
  const { t } = timeline(nudgeBook);
  const m = character === "jake";
  const scroll = scene(m ? "scroll-m.png" : "scroll-f.png");
  const span = (b: Span, pad = BLEND) => ({ from: b.from, durationInFrames: b.len + pad });
  const half = (b: Span) => Math.round(b.len / 2);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0d0d0d" }}>
      <Bed />

      {/* 1. the book, the lamp, page 12 */}
      <Sequence {...span(t.wants)}>
        <Fade>
          <Still src={scene("t1-nightstand.png")} origin="62% 62%" />
          <Glow x="72%" y="38%" color="rgba(232,197,71,0.55)" size={700} base={0.35} flicker={0.06} />
          <Scrim />
        </Fade>
      </Sequence>
      <Cap from={t.wants.from} dur={t.wants.len} text={S.wants} size={70} />

      {/* 2. the book, and then the phone */}
      <Sequence {...span(t.reach)}>
        <Fade>
          <Clip src={scene("v2-reach.mp4")} />
          <Scrim />
        </Fade>
      </Sequence>
      <Caps2 b={t.reach} a={S.every} c={S.phone} at={0.45} />

      {/* 3. "just five minutes", and the hour that went */}
      <Sequence {...span(t.scroll)}>
        <Fade>
          <Still src={scroll} origin="40% 35%" push={0.08} />
          <Glow x="40%" y="30%" color="rgba(170,210,255,0.5)" size={560} base={0.3} flicker={0.12} />
          <Scrim />
          <ClockJump a={S.clockA} b={S.clockB} />
        </Fade>
      </Sequence>
      <Cap from={t.scroll.from} dur={t.scroll.len} text={S.five} size={72} />

      {/* 4. the fixes that did not stick */}
      <Sequence {...span(t.tried)}>
        <Fade>
          <Still src={scroll} push={0.02} dim={0.55} blur={18} />
          <Scrim />
          <Stage k={K} left={PHONE_LEFT} top={PHONE_TOP}>
            <Sequence durationInFrames={half(t.tried) + 6}>
              <DrawnScreen k={K}>
                <DeleteGrid />
              </DrawnScreen>
            </Sequence>
            <Sequence from={half(t.tried)}>
              <Screen fadeIn={6}>
                <DrawnScreen k={K}>
                  <BlockerToggle />
                </DrawnScreen>
              </Screen>
            </Sequence>
          </Stage>
        </Fade>
      </Sequence>
      <Caps2 b={t.tried} a={S.deleted} c={S.blocker} />

      {/* 5. a reflex, not a decision */}
      <Sequence {...span(t.reflex)}>
        <Fade>
          <Clip src={scene("v3-thumb.mp4")} rate={0.85} />
          <Scrim />
        </Fade>
      </Sequence>
      <Cap from={t.reflex.from} dur={t.reflex.len} text={S.reflex} />

      {/* 6. (cut A) where the idea comes from */}
      {t.nudgeBook ? (
        <>
          <Sequence {...span(t.nudgeBook)}>
            <Fade>
              <Plate portrait />
              <PlainBook />
            </Fade>
          </Sequence>
          <Caps2 b={t.nudgeBook} a={S.thaler} c={S.idea} top={300} size={66} />
        </>
      ) : null}

      {/* 7. the nudge: the feed keeps going, then the question, with the way
          through it on screen the whole time the caption says so */}
      <Sequence {...span(t.nudge)}>
        <Fade>
          <Still src={scroll} push={0.02} dim={0.6} blur={20} />
          <Scrim />
          <Stage k={K} left={PHONE_LEFT} top={PHONE_TOP}>
            <Sequence durationInFrames={sec(1.6) + 8}>
              <DrawnScreen k={K}>
                <Feed />
              </DrawnScreen>
            </Sequence>
            <Sequence from={sec(1.6)}>
              <Screen fadeIn={8}>
                <Video src={staticFile(clipSrc("en", "01_nudge.mp4"))} muted playbackRate={0.8} style={{ position: "absolute", inset: 0, width: "100%" }} />
              </Screen>
            </Sequence>
          </Stage>
        </Fade>
      </Sequence>
      <Caps2 b={t.nudge} a={S.taps} c={S.choice} size={56} />

      {/* 8. most nights the pages; some nights not, and that is allowed */}
      <Sequence {...span(t.reading)}>
        <Fade>
          <Sequence durationInFrames={half(t.reading) + BLEND}>
            <Fade>
              <Clip src={scene(m ? "v1m-reading.mp4" : "v1-reading.mp4")} trimBefore={sec(1)} />
            </Fade>
          </Sequence>
          <Sequence from={half(t.reading)}>
            <Fade out={false}>
              <Still src={scroll} origin="40% 35%" push={0.04} dim={0.15} />
              <Glow x="40%" y="30%" color="rgba(170,210,255,0.5)" size={560} base={0.25} flicker={0.1} />
            </Fade>
          </Sequence>
          <Scrim />
        </Fade>
      </Sequence>
      <Caps2 b={t.reading} a={S.most} c={S.skips} />

      {/* 9. the book off page 12, onto the shelf */}
      <Sequence {...span(t.shelf)}>
        <Fade>
          <Clip src={scene("v4-shelf.mp4")} rate={1.2} />
          <Scrim />
        </Fade>
      </Sequence>
      <Cap from={t.shelf.from} dur={t.shelf.len} text={S.finished} />

      {/* 10. the line, the name, the store */}
      <Sequence from={t.end.from} durationInFrames={t.end.len}>
        <Fade out={false}>
          <EndCard portrait locale="en" bare />
        </Fade>
      </Sequence>
      <Sequence from={t.end.from} durationInFrames={t.end.len}>
        <Caption text={S.closing} align="center" top={560} size={60} exitAt={-1} />
      </Sequence>
    </AbsoluteFill>
  );
};
