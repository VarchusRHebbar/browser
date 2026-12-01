import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { TransitionSeries, springTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { has, ModernWeddingProps } from "../schemas";
import { buildTimeline, SceneSpec } from "../timeline";
import { fonts } from "../fonts";
import { SpringIn, SpringWords, fitSize } from "../components/SpringIn";
import { PhotoFrame } from "../components/PhotoFrame";
import { MapLink } from "../components/MapLink";
import { BackgroundMusic } from "../components/BackgroundMusic";
import { Watermark } from "../components/Watermark";
import { BLUSH, BLUSH_DEEP, FloralSprig, Hairline, IvoryBackground, ROSE_TEXT } from "../components/Modern";

type SceneId = "save" | "names" | "date" | "venue" | "rsvp";
const TRANSITION = 24;

export const modernTimeline = (_p: ModernWeddingProps) => {
  const scenes: SceneSpec<SceneId>[] = [
    { id: "save", frames: 190 },
    { id: "names", frames: 250 },
    { id: "date", frames: 200 },
    { id: "venue", frames: 220 },
    { id: "rsvp", frames: 210 },
  ];
  return buildTimeline(scenes, TRANSITION);
};

const Center: React.FC<{ children: React.ReactNode; gap?: number; pad?: number }> = ({ children, gap = 34, pad = 130 }) => (
  <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap, padding: `0 ${pad}px`, textAlign: "center" }}>
    {children}
  </AbsoluteFill>
);

const Eyebrow: React.FC<{ children: React.ReactNode; delay?: number }> = ({ children, delay = 0 }) => (
  <SpringIn delay={delay}>
    <div style={{ fontFamily: fonts.serif, fontSize: 34, letterSpacing: 14, color: BLUSH_DEEP, textTransform: "uppercase" }}>{children}</div>
  </SpringIn>
);

/** Corner sprigs that frame every scene. */
const Florals: React.FC<{ seed?: number }> = ({ seed = 0 }) => {
  const { height } = useVideoConfig();
  const k = height < 1500 ? 0.55 : 1; // smaller sprigs on the square thumbnail
  return (
    <>
      <FloralSprig delay={seed} size={520 * k} style={{ left: -40 * k, bottom: -30 * k }} />
      <FloralSprig delay={seed + 10} size={480 * k} flip rotate={180} style={{ right: -60 * k, top: -20 * k }} />
    </>
  );
};

const SaveScene: React.FC<{ p: ModernWeddingProps }> = ({ p }) => (
  <AbsoluteFill>
    <Florals />
    <Center gap={30}>
      <Eyebrow delay={4}>{p.tagline || "We're getting married"}</Eyebrow>
      <SpringWords text={p.saveTheDate} delay={14} stagger={7} style={{ fontFamily: fonts.modernScript, fontSize: 210, color: ROSE_TEXT, lineHeight: 1.05 }} />
      <Hairline delay={34} width={420} />
    </Center>
  </AbsoluteFill>
);

export const ModernNames: React.FC<{ p: ModernWeddingProps; compact?: boolean }> = ({ p, compact }) => {
  const k = compact ? 0.75 : 1;
  const size = (n: string) => fitSize(n, 150 * k, 800 * k, 0.5);
  return (
    <AbsoluteFill>
      <Florals seed={4} />
      <Center gap={compact ? 14 : 26} pad={compact ? 90 : 130}>
        {has(p.photo) && (
          <div style={{ marginBottom: compact ? 8 : 30 }}>
            <PhotoFrame src={p.photo} size={compact ? 250 : 420} ringColor={BLUSH} ringColor2="#FFFFFF" glow="rgba(216,154,152,0.45)" />
          </div>
        )}
        <SpringIn delay={8} from="left" distance={140}>
          <div style={{ fontFamily: fonts.serif, fontSize: size(p.partnerOne), color: ROSE_TEXT, letterSpacing: 2, lineHeight: 1.1 }}>{p.partnerOne}</div>
        </SpringIn>
        <SpringIn delay={18} from="scale">
          <div style={{ fontFamily: fonts.modernScript, fontSize: 120 * k, color: BLUSH_DEEP, lineHeight: 0.9 }}>and</div>
        </SpringIn>
        <SpringIn delay={26} from="right" distance={140}>
          <div style={{ fontFamily: fonts.serif, fontSize: size(p.partnerTwo), color: ROSE_TEXT, letterSpacing: 2, lineHeight: 1.1 }}>{p.partnerTwo}</div>
        </SpringIn>
        <div style={{ marginTop: 14 }}>
          <Hairline delay={36} width={compact ? 300 : 380} />
        </div>
      </Center>
    </AbsoluteFill>
  );
};

const DateScene: React.FC<{ p: ModernWeddingProps }> = ({ p }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Florals seed={2} />
      <Center gap={36}>
        <Eyebrow>Save our date</Eyebrow>
        <SpringIn delay={10} from="blur">
          <div
            style={{
              width: 680, padding: "56px 48px", borderRadius: 32, background: "rgba(255,255,255,0.65)",
              border: `2px solid ${BLUSH}`, boxShadow: `0 30px 80px rgba(216,154,152,${0.25 + Math.sin(frame / 20) * 0.05})`,
            }}
          >
            <div style={{ fontFamily: fonts.serif, fontSize: fitSize(p.weddingDate, 76, 1100, 0.5), color: ROSE_TEXT, lineHeight: 1.3, textWrap: "balance" }}>{p.weddingDate}</div>
          </div>
        </SpringIn>
        {has(p.weddingTime) && (
          <SpringIn delay={24}>
            <div style={{ fontFamily: fonts.modernScript, fontSize: 96, color: BLUSH_DEEP }}>{p.weddingTime}</div>
          </SpringIn>
        )}
      </Center>
    </AbsoluteFill>
  );
};

const VenueScene: React.FC<{ p: ModernWeddingProps }> = ({ p }) => (
  <AbsoluteFill>
    <Florals seed={2} />
    <Center gap={32}>
      <Eyebrow>The venue</Eyebrow>
      <SpringIn delay={10} from="up">
        <div style={{ fontFamily: fonts.serif, fontSize: fitSize(p.venueName, 84, 820, 0.55), color: ROSE_TEXT, lineHeight: 1.2 }}>{p.venueName}</div>
      </SpringIn>
      <Hairline delay={18} width={300} />
      <SpringIn delay={24}>
        <div style={{ fontFamily: fonts.serif, fontSize: 42, color: ROSE_TEXT, opacity: 0.85, lineHeight: 1.45 }}>{p.venueAddress}</div>
      </SpringIn>
      <SpringIn delay={30}>
        <div style={{ fontFamily: fonts.modernScript, fontSize: 100, color: BLUSH_DEEP }}>{p.city}</div>
      </SpringIn>
      <MapLink url={p.mapsUrl} delay={40} color={ROSE_TEXT} background="rgba(255,255,255,0.7)" border={BLUSH} holeColor="#FFFFFF" fontFamily={fonts.serif} />
    </Center>
  </AbsoluteFill>
);

const RsvpScene: React.FC<{ p: ModernWeddingProps }> = ({ p }) => (
  <AbsoluteFill>
    <Florals seed={2} />
    <Center gap={30}>
      <SpringIn delay={0} from="blur">
        <div style={{ fontFamily: fonts.modernScript, fontSize: 170, color: ROSE_TEXT, lineHeight: 1 }}>{p.rsvpLabel}</div>
      </SpringIn>
      <Hairline delay={12} width={360} />
      <SpringIn delay={18}>
        <div style={{ fontFamily: fonts.serif, fontSize: 52, color: ROSE_TEXT }}>{p.rsvpName}</div>
      </SpringIn>
      <SpringIn delay={26} from="scale">
        <div style={{ fontFamily: fonts.serif, fontSize: 58, color: "#fff", background: BLUSH_DEEP, padding: "16px 52px", borderRadius: 999, letterSpacing: 2 }}>{p.rsvpPhone}</div>
      </SpringIn>
      {has(p.rsvpBy) && (
        <SpringIn delay={34}>
          <div style={{ fontFamily: fonts.serif, fontStyle: "italic", fontSize: 38, color: ROSE_TEXT, opacity: 0.8 }}>{p.rsvpBy}</div>
        </SpringIn>
      )}
      {has(p.closingLine) && (
        <SpringIn delay={44}>
          <div style={{ fontFamily: fonts.modernScript, fontSize: 84, color: BLUSH_DEEP, marginTop: 30, textWrap: "balance" }}>{p.closingLine}</div>
        </SpringIn>
      )}
    </Center>
  </AbsoluteFill>
);

const sceneMap: Record<SceneId, React.FC<{ p: ModernWeddingProps }>> = {
  save: SaveScene,
  names: ModernNames,
  date: DateScene,
  venue: VenueScene,
  rsvp: RsvpScene,
};

// Alternate gentle slides and fades between scenes.
const presentations = [
  () => slide({ direction: "from-right" }),
  () => fade(),
  () => slide({ direction: "from-bottom" }),
  () => fade(),
];

export const ModernWedding: React.FC<ModernWeddingProps> = (p) => {
  const { scenes } = modernTimeline(p);
  return (
    <AbsoluteFill style={{ backgroundColor: "#FBF6EF" }}>
      <IvoryBackground />
      <TransitionSeries>
        {scenes.map((s, i) => {
          const Scene = sceneMap[s.id];
          return (
            <React.Fragment key={s.id}>
              {i > 0 && (
                <TransitionSeries.Transition
                  presentation={presentations[(i - 1) % presentations.length]()}
                  timing={springTiming({ config: { damping: 200 }, durationInFrames: TRANSITION })}
                />
              )}
              <TransitionSeries.Sequence durationInFrames={s.frames}>
                <Scene p={p} />
              </TransitionSeries.Sequence>
            </React.Fragment>
          );
        })}
      </TransitionSeries>
      <Watermark show={p.showWatermark} color={BLUSH_DEEP} fontFamily={fonts.serif} />
      <BackgroundMusic src={p.music} volume={p.musicVolume} />
    </AbsoluteFill>
  );
};

export const ModernWeddingThumbnail: React.FC<ModernWeddingProps> = (p) => (
  <AbsoluteFill>
    <IvoryBackground />
    <ModernNames p={p} compact />
    <Watermark show={p.showWatermark} color={BLUSH_DEEP} fontFamily={fonts.serif} />
  </AbsoluteFill>
);
