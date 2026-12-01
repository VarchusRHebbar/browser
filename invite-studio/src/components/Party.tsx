import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";

export const PARTY = ["#FF4D8D", "#FFC93C", "#3EC1F3", "#7C5CFF", "#2ED8A3", "#FF8A3D"];

/** Bright gradient that slowly shifts hue, plus soft dots. */
export const PartyBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const shift = Math.sin(frame / 90) * 20;
  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(${160 + shift}deg, #5B2EFF 0%, #B23CFF 35%, #FF4D8D 70%, #FF9A3D 100%)`,
      }}
    >
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.13) 3px, transparent 3.5px)",
          backgroundSize: "60px 60px",
          backgroundPosition: `${frame * 0.4}px ${frame * 0.8}px`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Falling, fluttering confetti (rects + circles + ribbons). */
export const Confetti: React.FC<{ count?: number; burstAt?: number }> = ({ count = 90, burstAt = 0 }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const f = frame - burstAt;
  if (f < 0) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {[...Array(count)].map((_, i) => {
        const speed = 3 + random(`cs${i}`) * 5;
        const x0 = random(`cx${i}`) * width;
        const start = -random(`cy${i}`) * height * 1.2;
        const y = ((start + f * speed) % (height + 300) + height + 300) % (height + 300) - 150;
        const sway = Math.sin(f / fps * (2 + random(`cw${i}`) * 2) + i) * 40;
        const rot = f * (4 + random(`cr${i}`) * 8);
        const flip = Math.cos(f / 6 + i);
        const shape = i % 3;
        const color = PARTY[i % PARTY.length];
        const w = shape === 2 ? 10 : 18 + random(`sz${i}`) * 10;
        const h = shape === 1 ? w : shape === 2 ? 44 : w * 0.55;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x0 + sway,
              top: y,
              width: w,
              height: h,
              background: color,
              borderRadius: shape === 1 ? "50%" : 3,
              transform: `rotate(${rot}deg) scaleY(${flip})`,
              opacity: interpolate(f, [0, 10], [0, 1], { extrapolateRight: "clamp" }),
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const Balloon: React.FC<{ color: string; size: number }> = ({ color, size }) => (
  <svg width={size} height={size * 2} viewBox="0 0 60 120">
    <defs>
      <radialGradient id={`b-${color.slice(1)}`} cx="35%" cy="30%" r="75%">
        <stop offset="0%" stopColor="#ffffff" stopOpacity={0.9} />
        <stop offset="25%" stopColor={color} />
        <stop offset="100%" stopColor={color} stopOpacity={0.85} />
      </radialGradient>
    </defs>
    <path d="M30 120 C 24 100, 38 88, 30 68" stroke="rgba(255,255,255,0.8)" strokeWidth={1.2} fill="none" />
    <path d="M26 66 L34 66 L30 60 Z" fill={color} />
    <ellipse cx={30} cy={32} rx={27} ry={31} fill={`url(#b-${color.slice(1)})`} />
  </svg>
);

/** Balloons rising from the bottom and swaying. */
export const Balloons: React.FC<{ count?: number }> = ({ count = 10 }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {[...Array(count)].map((_, i) => {
        const size = 90 + random(`bs${i}`) * 80;
        const speed = 1.6 + random(`bv${i}`) * 1.8;
        const x = (i / count) * width + random(`bx${i}`) * 80 - 40;
        const cycle = height + size * 2.4;
        const y = height + size * 0.2 - ((frame * speed + random(`by${i}`) * cycle) % cycle);
        const sway = Math.sin(frame / fps * 1.2 + i * 1.7) * 30;
        const tilt = Math.sin(frame / fps * 1.2 + i * 1.7 + 0.6) * 8;
        return (
          <div key={i} style={{ position: "absolute", left: x + sway, top: y, transform: `rotate(${tilt}deg)`, opacity: 0.92 }}>
            <Balloon color={PARTY[(i * 2) % PARTY.length]} size={size} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Twinkling stars sprinkled around. */
export const Sparkles: React.FC<{ count?: number }> = ({ count = 18 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {[...Array(count)].map((_, i) => {
        const s = Math.max(0, Math.sin(frame / 10 + i * 2.3));
        const size = 20 + random(`ss${i}`) * 30;
        return (
          <svg key={i} width={size} height={size} viewBox="-10 -10 20 20"
            style={{ position: "absolute", left: random(`sx${i}`) * width, top: random(`sy${i}`) * height, opacity: s, transform: `scale(${0.5 + s * 0.6}) rotate(${frame * 2}deg)` }}>
            <path d="M0 -10 L2 -2 L10 0 L2 2 L0 10 L-2 2 L-10 0 L-2 -2 Z" fill="#FFF6C9" />
          </svg>
        );
      })}
    </AbsoluteFill>
  );
};
