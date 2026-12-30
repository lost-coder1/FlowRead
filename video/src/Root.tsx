import { Composition } from "remotion";
import "./flowread/fonts";
import { Promo, TOTAL_FRAMES } from "./flowread/Promo";
import { PromoVertical, V_WIDTH, V_HEIGHT } from "./flowread/PromoVertical";
import { FPS, WIDTH, HEIGHT } from "./flowread/theme";
import { FgsDemo, W as FGS_W, H as FGS_H, TOTAL_FRAMES as FGS_FRAMES } from "./flowread/FgsDemo";
import { Locale } from "./flowread/strings";
import { ShortS1, S1_FRAMES, S1_WIDTH, S1_HEIGHT } from "./flowread/ShortS1";

/* Four renders off two compositions: the orientation is layout, the locale is
   copy, and neither duplicates the edit. */
const CUTS: { id: string; locale: Locale; vertical: boolean }[] = [
  { id: "FlowReadPromo", locale: "en", vertical: false },
  { id: "FlowReadPromoVertical", locale: "en", vertical: true },
  { id: "FlowReadPromoHI", locale: "hi", vertical: false },
  { id: "FlowReadPromoVerticalHI", locale: "hi", vertical: true },
];

export const RemotionRoot: React.FC = () => (
  <>
    {CUTS.map(({ id, locale, vertical }) => (
      <Composition
        key={id}
        id={id}
        component={vertical ? PromoVertical : Promo}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={vertical ? V_WIDTH : WIDTH}
        height={vertical ? V_HEIGHT : HEIGHT}
        defaultProps={{ locale }}
      />
    ))}

    {/* The Play Console demo for the specialUse foreground service
        declaration. Not a cut of the promo and not derived from it: a reviewer
        needs the notification drawer legible, so this one is portrait, full
        frame, silent and plainly captioned. See FgsDemo.tsx. */}
    <Composition
      id="FgsDemo"
      component={FgsDemo}
      durationInFrames={FGS_FRAMES}
      fps={FPS}
      width={FGS_W}
      height={FGS_H}
    />

    {/* Phase 18's shorts. English only until the owner signs off the Hindi
        lines in strings.ts (section 16); the HI cut is one more entry here. */}
    <Composition
      id="ShortS1"
      component={ShortS1}
      durationInFrames={S1_FRAMES}
      fps={FPS}
      width={S1_WIDTH}
      height={S1_HEIGHT}
      defaultProps={{ locale: "en" as Locale }}
    />
  </>
);
