import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { TransitionSeries, springTiming } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { fade } from "@remotion/transitions/fade";
import { has, BirthdayProps } from "../schemas";
import { buildTimeline, SceneSpec } from "../timeline";
import { fonts } from "../fonts";
import { SpringIn, SpringWords, fitSize } from "../components/SpringIn";
import { PhotoFrame } from "../components/PhotoFrame";
import { MapLink } from "../components/MapLink";
import { BackgroundMusic } from "../components/BackgroundMusic";
import { Watermark } from "../components/Watermark";
import { Balloons, Confetti, PARTY, PartyBackground, Sparkles } from "../components/Party";

type SceneId = "invited" | "name" | "when" | "venue" | "rsvp";
const TRANSITION = 18;

export const birthdayTimeline = (_p: BirthdayProps) => {
  const scenes: SceneSpec<SceneId>[] = [
    { id: "invited", frames: 170 },
    { id: "name", frames: 260 },
    { id: "when", frames: 200 },
    { id: "venue", frames: 220 },
    { id: "rsvp", frames: 200 },
  ];
  return buildTimeline(scenes, TRANSITION);
};

export const ordinal = (n: number) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

const Center: React.FC<{ children: React.ReactNode; gap?: number; pad?: number }> = ({ children, gap = 36, pad = 110 }) => (
  <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap, padding: `0 ${pad}px`, textAlign: "center" }}>
    {children}
  </AbsoluteFill>
);

const Card: React.FC<{ children: React.ReactNode; delay?: number; color?: string }> = ({ children, delay = 0, color = "#fff" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 9, stiffness: 120 } });
  const wobble = Math.sin(frame / fps * 2) * 1.2;
  return (
    <div
      style={{
        background: color, borderRadius: 48, padding: "60px 64px", width: 820,
        boxShadow: "0 24px 0 rgba(0,0,0,0.15), 0 40px 80px rgba(60,0,80,0.35)",
        transform: `scale(${interpolate(p, [0, 1], [0.3, 1])}) rotate(${(1 - p) * -12 + wobble}deg)`,
        opacity: interpolate(p, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }),
        display: "flex", flexDirection: "column", alignItems: "center", gap: 24,
      }}
    >
      {children}
    </div>
  );
};

const Chip: React.FC<{ children: React.ReactNode; color: string; delay: number }> = ({ children, color, delay }) => (
  <SpringIn delay={delay} from="scale" damping={8}>
    <div style={{ fontFamily: fonts.fun, fontWeight: 700, fontSize: 36, color: "#fff", background: color, padding: "10px 32px", borderRadius: 999, letterSpacing: 3, textTransform: "uppercase" }}>{children}</div>
  </SpringIn>
);

const outline = "0 6px 0 rgba(0,0,0,0.18)";

const InvitedScene: React.FC<{ p: BirthdayProps }> = ({ p }) => (
  <Center gap={40}>
    <SpringIn from="scale" damping={7}>
      <div style={{ fontSize: 180, lineHeight: 1 }}>
        <svg width={220} height={220} viewBox="0 0 100 100">
          <rect x={14} y={42} width={72} height={50} rx={6} fill={PARTY[0]} />
          <rect x={8} y={30} width={84} height={18} rx={5} fill={PARTY[1]} />
          <rect x={45} y={30} width={10} height={62} fill={PARTY[2]} />
          <path d="M50 30 C 30 10, 18 22, 30 30 Z M50 30 C 70 10, 82 22, 70 30 Z" fill={PARTY[3]} />
        </svg>
      </div>
    </SpringIn>
    <SpringWords text={p.invitedLine} delay={10} stagger={6} style={{ fontFamily: fonts.funScript, fontSize: fitSize(p.invitedLine, 140, 1500, 0.5), color: "#fff", lineHeight: 1.3, textShadow: outline }} />
    {has(p.subLine) && (
      <SpringIn delay={30}>
        <div style={{ fontFamily: fonts.fun, fontWeight: 500, fontSize: 52, color: "#FFF4C2" }}>{p.subLine}</div>
      </SpringIn>
    )}
  </Center>
);

export const BirthdayName: React.FC<{ p: BirthdayProps; compact?: boolean }> = ({ p, compact }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = compact ? 0.72 : 1;
  const pop = spring({ frame: frame - 24, fps, config: { damping: 6, stiffness: 150 } });
  const bounce = Math.abs(Math.sin(frame / fps * 2.4)) * 14;
  return (
    <Center gap={compact ? 10 : 22} pad={compact ? 80 : 110}>
      {has(p.photo) && (
        <div style={{ marginBottom: compact ? 4 : 20 }}>
          <PhotoFrame src={p.photo} size={compact ? 260 : 400} ringColor={PARTY[1]} ringColor2={PARTY[0]} glow="rgba(255,255,255,0.5)" />
        </div>
      )}
      <SpringIn delay={6} from="down">
        <div style={{ fontFamily: fonts.funScript, fontSize: fitSize(p.name, 150 * k, 840 * k, 0.55), color: "#fff", lineHeight: 1.25, textShadow: outline }}>{p.name}</div>
      </SpringIn>
      <SpringIn delay={14}>
        <div style={{ fontFamily: fonts.fun, fontWeight: 600, fontSize: 48 * k, color: "#FFF4C2", letterSpacing: 4 }}>is turning</div>
      </SpringIn>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 10, transform: `scale(${pop}) translateY(${-bounce}px)` }}>
        <div style={{ fontFamily: fonts.fun, fontWeight: 700, fontSize: (has(p.photo) ? 230 : 320) * k, lineHeight: 0.9, color: PARTY[1], WebkitTextStroke: "6px #fff", textShadow: "0 12px 0 rgba(0,0,0,0.2)" }}>{p.age}</div>
      </div>
      <SpringIn delay={34} from="scale" damping={9}>
        <div style={{ fontFamily: fonts.fun, fontWeight: 700, fontSize: 56 * k, color: "#fff", background: PARTY[0], padding: "12px 44px", borderRadius: 999, boxShadow: outline }}>
          {ordinal(p.age)} {p.ageSuffix}
        </div>
      </SpringIn>
    </Center>
  );
};

const WhenScene: React.FC<{ p: BirthdayProps }> = ({ p }) => (
  <Center>
    <Card>
      <Chip color={PARTY[3]} delay={8}>When</Chip>
      <SpringIn delay={14}>
        <div style={{ fontFamily: fonts.fun, fontWeight: 700, fontSize: fitSize(p.date, 72, 700, 0.55), color: "#3B1A6B", lineHeight: 1.25 }}>{p.date}</div>
      </SpringIn>
      <SpringIn delay={22} from="scale" damping={8}>
        <div style={{ fontFamily: fonts.fun, fontWeight: 600, fontSize: 64, color: PARTY[0] }}>{p.time}</div>
      </SpringIn>
    </Card>
  </Center>
);

const VenueScene: React.FC<{ p: BirthdayProps }> = ({ p }) => (
  <Center gap={40}>
    <Card>
      <Chip color={PARTY[2]} delay={8}>Where</Chip>
      <SpringIn delay={14}>
        <div style={{ fontFamily: fonts.fun, fontWeight: 700, fontSize: fitSize(p.venueName, 72, 700, 0.55), color: "#3B1A6B", lineHeight: 1.2 }}>{p.venueName}</div>
      </SpringIn>
      <SpringIn delay={20}>
        <div style={{ fontFamily: fonts.fun, fontWeight: 400, fontSize: 40, color: "#5E4A7E", lineHeight: 1.4 }}>{p.venueAddress}</div>
      </SpringIn>
      <SpringIn delay={26} from="scale">
        <div style={{ fontFamily: fonts.funScript, fontSize: 64, color: PARTY[0] }}>{p.city}</div>
      </SpringIn>
    </Card>
    <MapLink url={p.mapsUrl} delay={36} color="#fff" background="rgba(59,26,107,0.55)" border="#fff" holeColor="#7C3AED" fontFamily={fonts.fun} />
  </Center>
);

const RsvpScene: React.FC<{ p: BirthdayProps }> = ({ p }) => (
  <Center gap={40}>
    <SpringIn from="scale" damping={7}>
      <div style={{ fontFamily: fonts.funScript, fontSize: 150, color: "#fff", textShadow: outline }}>{p.rsvpLabel}</div>
    </SpringIn>
    <SpringIn delay={12}>
      <div style={{ fontFamily: fonts.fun, fontWeight: 600, fontSize: 54, color: "#FFF4C2" }}>{p.rsvpName}</div>
    </SpringIn>
    <SpringIn delay={20} from="scale" damping={8}>
      <div style={{ fontFamily: fonts.fun, fontWeight: 700, fontSize: 64, color: "#3B1A6B", background: PARTY[1], padding: "18px 56px", borderRadius: 999, boxShadow: outline }}>{p.rsvpPhone}</div>
    </SpringIn>
    {has(p.closingLine) && (
      <SpringWords text={p.closingLine} delay={34} stagger={5} style={{ fontFamily: fonts.funScript, fontSize: 84, color: "#fff", marginTop: 40, textShadow: outline }} />
    )}
  </Center>
);

const sceneMap: Record<SceneId, React.FC<{ p: BirthdayProps }>> = {
  invited: InvitedScene,
  name: BirthdayName,
  when: WhenScene,
  venue: VenueScene,
  rsvp: RsvpScene,
};

const presentations = [
  () => slide({ direction: "from-left" }),
  () => slide({ direction: "from-right" }),
  () => slide({ direction: "from-bottom" }),
  () => fade(),
];

export const Birthday: React.FC<BirthdayProps> = (p) => {
  const { scenes } = birthdayTimeline(p);
  return (
    <AbsoluteFill style={{ backgroundColor: "#5B2EFF" }}>
      <PartyBackground />
      <Balloons />
      <Sparkles />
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
      <Confetti />
      <Watermark show={p.showWatermark} color="#ffffff" fontFamily={fonts.fun} />
      <BackgroundMusic src={p.music} volume={p.musicVolume} />
    </AbsoluteFill>
  );
};

export const BirthdayThumbnail: React.FC<BirthdayProps> = (p) => (
  <AbsoluteFill>
    <PartyBackground />
    <Balloons count={7} />
    <BirthdayName p={p} compact />
    <Confetti count={50} />
    <Watermark show={p.showWatermark} color="#ffffff" fontFamily={fonts.fun} />
  </AbsoluteFill>
);
