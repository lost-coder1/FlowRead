import { AbsoluteFill, Sequence, Video, staticFile, useVideoConfig } from "remotion";
import { Caption } from "./Caption";
import { COLORS, FPS } from "./theme";

/* The Play Console demo for the specialUse foreground service declaration.
 *
 * Deliberately NOT built like the store promo, and kept out of Promo.tsx for
 * that reason. Section 27's compositions sell the app: a device plate, a music
 * bed, a camera that scales the whole phone, kinetic captions over footage. A
 * reviewer wants none of that. They want to see, plainly, what the service is
 * for, that the user turned it on, what it puts in the notification drawer,
 * and that it goes away when it has nothing to do -- which is the criterion
 * Claude.md section 8.4 rule 3 claims and the only one provable on camera.
 *
 * Three rules, each the opposite of the promo's:
 *
 * 1. Portrait and unscaled. Letterboxing a 1080x2340 capture into the promo's
 *    1920x1080 would shrink the phone UI to a third of the frame, and
 *    notification text is the thing that most has to stay readable.
 *
 * 2. Silent. A reviewer may well watch muted, so nothing audible may be
 *    load-bearing. There is no bed and no voice-over.
 *
 * 3. The captions get their own band; they never overlay the footage. The
 *    promo can lay a line across a screenshot because it is selling a mood.
 *    Here the bottom of the phone screen is where "Continue to Chrome anyway"
 *    lives, and section 27 rule 2 was written because a caption claiming
 *    "always your choice" over footage that hid the escape hatch is worse than
 *    no video at all. A band cannot crop what it sits below.
 */

export const W = 1080;
export const H = 2340;

/* The footage occupies everything above the band. 1080x2340 contained into
   1080x1990 lands at 918x1990 with a small gutter either side -- the whole
   phone screen, nothing cropped. */
const VIDEO_H = 1990;

/* Beat boundaries in seconds, read off beats.txt, which the capture script
   writes as it drives the device. They are measured, not planned: the first
   attempt timed captions to a script's sleeps and drifted badly, because every
   call through the DevTools bridge costs a second or two of its own. */
export const BEATS: { at: number; text: string }[] = [
  /* Take 1 (0 - 34.3s): what the user set up, and what the service posts.
     Every caption is timed to land *after* the thing it describes is on
     screen. Section 27 rule 2: a claim the footage under it does not yet
     support is worse than no caption. */
  { at: 0,    text: "FlowRead is a *reading habit* app." },
  { at: 4,    text: "The user picks the apps that distract them." },
  { at: 8,    text: "While it watches, the service posts *this*." },
  { at: 14,   text: "It reads *which app is in front* — nothing else." },
  { at: 21,   text: "No screen content. No browsing. No keystrokes." },
  { at: 28,   text: "Usage access is the *only* input it has." },

  /* Take 2 (34.3 - 63.7s): the whole reason the service exists. */
  { at: 34.5, text: "The user opens one of those apps." },
  { at: 39.5, text: "FlowRead offers a few pages first." },
  { at: 46,   text: "*Always* one tap to carry on to the app." },
  { at: 54,   text: "A nudge, *never* a block." },

  /* Take 3 (63.7 - 97.2s): the criterion the declaration actually claims. */
  { at: 64,   text: "In Settings, the user switches it off." },
  { at: 68,   text: "The service *stops itself*." },
  { at: 74,   text: "The notification goes with it." },
  { at: 80,   text: "It never runs with nothing to watch." },
  { at: 88.5, text: "Switched back on, the watch returns." },
  { at: 93,   text: "*FlowRead* — read instead of scroll." },
];

/* 97.2s of joined capture, at 30fps. */
export const TOTAL_FRAMES = Math.round(97.19 * FPS);

export const FgsDemo: React.FC = () => {
  const { fps } = useVideoConfig();
  const end = TOTAL_FRAMES / fps;

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.ink }}>
      <div style={{ position: "absolute", top: 0, left: 0, width: W, height: VIDEO_H }}>
        <Video
          src={staticFile("clips/fgs/demo.mp4")}
          style={{ width: "100%", height: "100%", objectFit: "contain" }}
        />
      </div>

      {BEATS.map((b, i) => {
        const next = BEATS[i + 1]?.at ?? end;
        const dur = Math.max(1, Math.round((next - b.at) * fps));
        return (
          <Sequence key={b.at} from={Math.round(b.at * fps)} durationInFrames={dur}>
            <Caption text={b.text} align="center" size={50} top={VIDEO_H + 96} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
