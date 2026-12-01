import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { has, TraditionalWeddingProps } from "../schemas";
import { buildTimeline, SceneSpec } from "../timeline";
import { fonts } from "../fonts";
import { SpringIn, SpringWords, fitSize } from "../components/SpringIn";
import { PhotoFrame } from "../components/PhotoFrame";
import { MapLink } from "../components/MapLink";
import { BackgroundMusic } from "../components/BackgroundMusic";
import { Watermark } from "../components/Watermark";
import { GOLD, GOLD_LIGHT, GOLD_DEEP, GoldBorder, MaroonBackground, MarigoldPetals, OrnateDivider, goldText } from "../components/Traditional";

type SceneId = "blessing" | "together" | "names" | "date" | "venue" | "reception" | "closing";
const TRANSITION = 20;

export const traditionalTimeline = (p: TraditionalWeddingProps) => {
  const scenes: SceneSpec<SceneId>[] = [
    { id: "blessing", frames: 150 },
    { id: "together", frames: 130 },
    { id: "names", frames: 240 },
    { id: "date", frames: 160 },
    { id: "venue", frames: 180 },
    ...(p.showReception ? [{ id: "reception" as const, frames: 160 }] : []),
    { id: "closing", frames: 160 },
  ];
  return buildTimeline(scenes, TRANSITION);
};

const cream = "#FFF3DC";

const Center: React.FC<{ children: React.ReactNode; gap?: number; pad?: number }> = ({ children, gap = 36, pad = 120 }) => (
  <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap, padding: `0 ${pad}px`, textAlign: "center" }}>
    {children}
  </AbsoluteFill>
);

const Label: React.FC<{ children: React.ReactNode; delay?: number }> = ({ children, delay = 0 }) => (
  <SpringIn delay={delay}>
    <div style={{ fontFamily: fonts.display, color: GOLD, fontSize: 40, letterSpacing: 10, textTransform: "uppercase" }}>{children}</div>
  </SpringIn>
);

const BlessingScene: React.FC<{ p: TraditionalWeddingProps }> = ({ p }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const halo = spring({ frame, fps, config: { damping: 18 } });
  const pulse = 1 + Math.sin(frame / 12) * 0.04;
  return (
    <Center gap={50}>
      <div style={{ position: "relative", width: 380, height: 380, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width={380} height={380} viewBox="-100 -100 200 200" style={{ position: "absolute", transform: `rotate(${frame * 0.4}deg) scale(${halo * pulse})`, opacity: 0.9 }}>
          {[...Array(36)].map((_, i) => (
            <line key={i} x1={0} y1={-58} x2={0} y2={i % 2 ? -78 : -96} stroke={GOLD} strokeWidth={i % 2 ? 1 : 2} transform={`rotate(${i * 10})`} />
          ))}
          <circle r={54} fill="none" stroke={GOLD} strokeWidth={1.5} />
        </svg>
        <div style={{ position: "absolute", width: 210, height: 210, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,210,120,0.55), transparent 70%)", transform: `scale(${pulse * 1.3})` }} />
        <SpringIn from="scale" delay={6}>
          <div style={{ fontFamily: fonts.devanagari, fontSize: 170, lineHeight: 1, ...goldText(frame) }}>ॐ</div>
        </SpringIn>
      </div>
      <SpringIn delay={18} from="blur">
        <div style={{ fontFamily: fonts.body, fontWeight: 600, fontSize: fitSize(p.blessing, 66, 820, 0.6), color: GOLD_LIGHT, textShadow: "0 0 24px rgba(255,200,100,0.6)" }}>{p.blessing}</div>
      </SpringIn>
      <OrnateDivider delay={30} />
      <SpringIn delay={40}>
        <div style={{ fontFamily: fonts.body, fontStyle: "italic", fontSize: 46, color: cream }}>{p.blessingSubtitle}</div>
      </SpringIn>
    </Center>
  );
};

const TogetherScene: React.FC<{ p: TraditionalWeddingProps }> = ({ p }) => (
  <Center gap={44}>
    <OrnateDivider delay={0} />
    <SpringWords text={p.invitationLine} delay={8} stagger={5} style={{ fontFamily: fonts.script, fontSize: 104, color: GOLD_LIGHT, lineHeight: 1.25, textShadow: "0 4px 16px rgba(0,0,0,0.5)" }} />
    <SpringIn delay={30}>
      <div style={{ fontFamily: fonts.body, fontSize: 48, color: cream, lineHeight: 1.4 }}>request the pleasure of your company<br />at the wedding celebration of</div>
    </SpringIn>
    <OrnateDivider delay={40} />
  </Center>
);

export const TraditionalNames: React.FC<{ p: TraditionalWeddingProps; compact?: boolean }> = ({ p, compact }) => {
  const frame = useCurrentFrame();
  const k = compact ? 0.78 : 1;
  const nameSize = (n: string) => fitSize(n, 140 * k, 820 * k, 0.48);
  return (
    <Center gap={compact ? 18 : 30} pad={compact ? 90 : 120}>
      {has(p.photo) && (
        <div style={{ marginBottom: compact ? 10 : 30 }}>
          <PhotoFrame src={p.photo} size={compact ? 260 : 400} ringColor={GOLD} ringColor2={GOLD_DEEP} glow="rgba(255,200,100,0.6)" />
        </div>
      )}
      <SpringIn delay={6} from="left" distance={160}>
        <div style={{ fontFamily: fonts.script, fontSize: nameSize(p.brideName), lineHeight: 1.15, ...goldText(frame) }}>{p.brideName}</div>
      </SpringIn>
      <SpringIn delay={14}>
        <div style={{ fontFamily: fonts.body, fontStyle: "italic", fontSize: 38 * k, color: cream }}>{p.brideParents}</div>
      </SpringIn>
      <SpringIn delay={20} from="scale">
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div style={{ width: 120 * k, height: 2, background: GOLD }} />
          <div style={{ fontFamily: fonts.script, fontSize: 90 * k, color: GOLD, lineHeight: 1 }}>&</div>
          <div style={{ width: 120 * k, height: 2, background: GOLD }} />
        </div>
      </SpringIn>
      <SpringIn delay={26} from="right" distance={160}>
        <div style={{ fontFamily: fonts.script, fontSize: nameSize(p.groomName), lineHeight: 1.15, ...goldText(frame) }}>{p.groomName}</div>
      </SpringIn>
      <SpringIn delay={34}>
        <div style={{ fontFamily: fonts.body, fontStyle: "italic", fontSize: 38 * k, color: cream }}>{p.groomParents}</div>
      </SpringIn>
    </Center>
  );
};

const DateScene: React.FC<{ p: TraditionalWeddingProps }> = ({ p }) => {
  const frame = useCurrentFrame();
  return (
    <Center gap={40}>
      <Label>Wedding</Label>
      <SpringIn delay={8} from="blur">
        <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: fitSize(p.weddingDate, 76, 820, 0.62), lineHeight: 1.3, ...goldText(frame) }}>{p.weddingDate}</div>
      </SpringIn>
      <OrnateDivider delay={18} />
      <SpringIn delay={26}>
        <div style={{ fontFamily: fonts.script, fontSize: 92, color: GOLD_LIGHT }}>{p.muhurthamLabel}</div>
      </SpringIn>
      <SpringIn delay={34} from="scale">
        <div style={{ fontFamily: fonts.body, fontWeight: 600, fontSize: 64, color: cream, padding: "16px 48px", border: `2px solid ${GOLD}`, borderRadius: 999, background: "rgba(0,0,0,0.2)" }}>
          {p.muhurthamTime}
        </div>
      </SpringIn>
    </Center>
  );
};

const VenueScene: React.FC<{ p: TraditionalWeddingProps }> = ({ p }) => {
  const frame = useCurrentFrame();
  return (
    <Center gap={36}>
      <Label>Venue</Label>
      <SpringIn delay={6} from="scale">
        <svg width={120} height={120} viewBox="0 0 100 100">
          <path d="M50 8 L58 30 L50 26 L42 30 Z M20 40 Q50 20 80 40 L80 46 L20 46 Z M24 50 L32 50 L32 86 L24 86 Z M46 50 L54 50 L54 86 L46 86 Z M68 50 L76 50 L76 86 L68 86 Z M14 88 L86 88 L86 94 L14 94 Z" fill={GOLD} />
        </svg>
      </SpringIn>
      <SpringIn delay={12} from="blur">
        <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: fitSize(p.venueName, 76, 820, 0.62), lineHeight: 1.25, ...goldText(frame) }}>{p.venueName}</div>
      </SpringIn>
      <SpringIn delay={20}>
        <div style={{ fontFamily: fonts.body, fontSize: 46, color: cream, lineHeight: 1.35 }}>{p.venueAddress}</div>
      </SpringIn>
      <SpringIn delay={26}>
        <div style={{ fontFamily: fonts.display, fontSize: 52, color: GOLD_LIGHT, letterSpacing: 8 }}>{p.city}</div>
      </SpringIn>
      <OrnateDivider delay={30} />
      <MapLink url={p.mapsUrl} delay={38} color={GOLD_LIGHT} background="rgba(0,0,0,0.28)" border={GOLD} holeColor="#5C0A1C" fontFamily={fonts.body} />
    </Center>
  );
};

const ReceptionScene: React.FC<{ p: TraditionalWeddingProps }> = ({ p }) => {
  const frame = useCurrentFrame();
  return (
    <Center gap={40}>
      <SpringIn delay={0} from="blur">
        <div style={{ fontFamily: fonts.script, fontSize: 130, lineHeight: 1.1, ...goldText(frame) }}>Reception</div>
      </SpringIn>
      <OrnateDivider delay={10} />
      {has(p.receptionDate) && (
        <SpringIn delay={18}>
          <div style={{ fontFamily: fonts.display, fontSize: fitSize(p.receptionDate, 62, 820, 0.62), color: GOLD_LIGHT }}>{p.receptionDate}</div>
        </SpringIn>
      )}
      {has(p.receptionTime) && (
        <SpringIn delay={26} from="scale">
          <div style={{ fontFamily: fonts.body, fontWeight: 600, fontSize: 58, color: cream }}>{p.receptionTime}</div>
        </SpringIn>
      )}
      {has(p.receptionVenue) && (
        <SpringIn delay={34}>
          <div style={{ fontFamily: fonts.body, fontStyle: "italic", fontSize: 50, color: cream, lineHeight: 1.35 }}>{p.receptionVenue}</div>
        </SpringIn>
      )}
    </Center>
  );
};

const ClosingScene: React.FC<{ p: TraditionalWeddingProps }> = ({ p }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const glow = interpolate(Math.sin(frame / fps * 2), [-1, 1], [12, 34]);
  return (
    <Center gap={46}>
      <OrnateDivider delay={0} />
      <SpringWords text={p.closingLine} delay={8} stagger={5} style={{ fontFamily: fonts.script, fontSize: fitSize(p.closingLine, 118, 1600, 0.5), color: GOLD_LIGHT, lineHeight: 1.25, textShadow: `0 0 ${glow}px rgba(255,200,100,0.8)` }} />
      <OrnateDivider delay={22} />
      {has(p.closingFamily) && (
        <SpringIn delay={34}>
          <div style={{ fontFamily: fonts.body, fontStyle: "italic", fontSize: 46, color: cream }}>{p.closingFamily}</div>
        </SpringIn>
      )}
    </Center>
  );
};

const sceneMap: Record<SceneId, React.FC<{ p: TraditionalWeddingProps }>> = {
  blessing: BlessingScene,
  together: TogetherScene,
  names: TraditionalNames,
  date: DateScene,
  venue: VenueScene,
  reception: ReceptionScene,
  closing: ClosingScene,
};

export const TraditionalWedding: React.FC<TraditionalWeddingProps> = (p) => {
  const { scenes } = traditionalTimeline(p);
  return (
    <AbsoluteFill style={{ backgroundColor: "#2B030B" }}>
      <MaroonBackground />
      <TransitionSeries>
        {scenes.map((s, i) => {
          const Scene = sceneMap[s.id];
          return (
            <React.Fragment key={s.id}>
              {i > 0 && <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: TRANSITION })} />}
              <TransitionSeries.Sequence durationInFrames={s.frames}>
                <Scene p={p} />
              </TransitionSeries.Sequence>
            </React.Fragment>
          );
        })}
      </TransitionSeries>
      <MarigoldPetals />
      <GoldBorder />
      <Watermark show={p.showWatermark} color={GOLD} fontFamily={fonts.body} />
      <BackgroundMusic src={p.music} volume={p.musicVolume} />
    </AbsoluteFill>
  );
};

/** 1080x1080 still of the names scene for WhatsApp previews. */
export const TraditionalWeddingThumbnail: React.FC<TraditionalWeddingProps> = (p) => (
  <AbsoluteFill>
    <MaroonBackground />
    <TraditionalNames p={p} compact />
    <MarigoldPetals count={16} />
    <GoldBorder inset={30} />
    <Watermark show={p.showWatermark} color={GOLD} fontFamily={fonts.body} />
  </AbsoluteFill>
);
