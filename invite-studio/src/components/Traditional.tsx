import React from "react";
import { AbsoluteFill, interpolate, interpolateColors, random, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const GOLD = "#E8C26A";
export const GOLD_LIGHT = "#FFE7A3";
export const GOLD_DEEP = "#B8862B";
export const MAROON = "#5C0A1C";
export const MAROON_DEEP = "#2B030B";

/** Rich maroon backdrop with a slowly rotating gold mandala. */
export const MaroonBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const rot = frame * 0.08;
  const size = Math.max(width, height) * 0.95;
  const petals = 24;
  return (
    <AbsoluteFill
      style={{ background: `radial-gradient(ellipse at 50% 42%, #8A1430 0%, ${MAROON} 45%, ${MAROON_DEEP} 100%)` }}
    >
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: 0.13 }}>
        <svg width={size} height={size} viewBox="-100 -100 200 200" style={{ transform: `rotate(${rot}deg)` }}>
          {[...Array(petals)].map((_, i) => (
            <g key={i} transform={`rotate(${(360 / petals) * i})`}>
              <path d="M0 -20 C 8 -40, 8 -60, 0 -92 C -8 -60, -8 -40, 0 -20" fill="none" stroke={GOLD} strokeWidth={0.6} />
              <circle cx={0} cy={-70} r={2} fill={GOLD} />
            </g>
          ))}
          {[22, 40, 62, 95].map((r) => (
            <circle key={r} r={r} fill="none" stroke={GOLD} strokeWidth={0.5} strokeDasharray={r > 60 ? "2 3" : undefined} />
          ))}
          {[...Array(12)].map((_, i) => (
            <g key={`b${i}`} transform={`rotate(${30 * i + 15})`}>
              <path d="M0 -24 C 10 -30, 10 -36, 0 -40 C -10 -36, -10 -30, 0 -24" fill={GOLD} opacity={0.5} />
            </g>
          ))}
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.45) 100%)" }} />
    </AbsoluteFill>
  );
};

const Corner: React.FC<{ rotate: number; style: React.CSSProperties }> = ({ rotate, style }) => (
  <svg width={190} height={190} viewBox="0 0 100 100" style={{ position: "absolute", transform: `rotate(${rotate}deg)`, ...style }}>
    <path d="M6 94 L6 30 C6 14 14 6 30 6 L94 6" fill="none" stroke={GOLD} strokeWidth={2.2} />
    <path d="M14 94 L14 34 C14 22 22 14 34 14 L94 14" fill="none" stroke={GOLD} strokeWidth={0.9} />
    <path d="M22 60 C 22 36, 36 22, 60 22 C 46 30, 34 42, 30 58 Z" fill={GOLD} opacity={0.9} />
    <circle cx={30} cy={30} r={5} fill={GOLD_LIGHT} />
    <path d="M44 34 C 52 26, 62 28, 66 36 C 58 34, 50 36, 44 34 Z" fill={GOLD} />
    <path d="M34 44 C 26 52, 28 62, 36 66 C 34 58, 36 50, 34 44 Z" fill={GOLD} />
  </svg>
);

/** Double gold frame with a pulsing glow and ornamental corners. */
export const GoldBorder: React.FC<{ inset?: number }> = ({ inset = 42 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pulse = 0.65 + Math.sin((frame / fps) * 2.2) * 0.35;
  const draw = spring({ frame, fps, config: { damping: 30 }, durationInFrames: 50 });
  const glow = `drop-shadow(0 0 ${8 + pulse * 14}px rgba(255, 205, 110, ${0.55 + pulse * 0.35}))`;
  return (
    <AbsoluteFill style={{ filter: glow, opacity: draw }}>
      <div style={{ position: "absolute", inset, border: `4px solid ${GOLD}`, borderRadius: 12 }} />
      <div style={{ position: "absolute", inset: inset + 16, border: `1.5px solid ${GOLD}`, borderRadius: 8 }} />
      <Corner rotate={0} style={{ left: inset - 14, top: inset - 14 }} />
      <Corner rotate={90} style={{ right: inset - 14, top: inset - 14 }} />
      <Corner rotate={180} style={{ right: inset - 14, bottom: inset - 14 }} />
      <Corner rotate={270} style={{ left: inset - 14, bottom: inset - 14 }} />
    </AbsoluteFill>
  );
};

const Petal: React.FC<{ color: string; size: number }> = ({ color, size }) => (
  <svg width={size} height={size * 1.25} viewBox="0 0 40 50">
    <defs>
      <radialGradient id={`pg-${color.slice(1)}`} cx="50%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#FFE08A" />
        <stop offset="100%" stopColor={color} />
      </radialGradient>
    </defs>
    <path d="M20 2 C 34 10, 38 30, 20 48 C 2 30, 6 10, 20 2 Z" fill={`url(#pg-${color.slice(1)})`} />
    <path d="M20 8 L20 42" stroke="rgba(150,60,0,0.35)" strokeWidth={1.2} />
  </svg>
);

/** Falling marigold petals (orange + yellow), deterministic so renders are reproducible. */
export const MarigoldPetals: React.FC<{ count?: number }> = ({ count = 34 }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const colors = ["#FF8C00", "#FFA500", "#FFB300", "#F57C00", "#FFC107"];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {[...Array(count)].map((_, i) => {
        const speed = 2.2 + random(`s${i}`) * 3;
        const size = 22 + random(`z${i}`) * 30;
        const x0 = random(`x${i}`) * width;
        const offset = random(`o${i}`) * (height + 200);
        const y = ((frame * speed + offset) % (height + 200)) - 100;
        const sway = Math.sin(frame / fps * (1 + random(`w${i}`)) + i) * 60;
        const rot = frame * (2 + random(`r${i}`) * 4) * (i % 2 ? 1 : -1);
        const flip = Math.cos(frame / 12 + i);
        const opacity = interpolate(frame, [0, 20], [0, 0.9], { extrapolateRight: "clamp" });
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x0 + sway,
              top: y,
              opacity,
              transform: `rotate(${rot}deg) scaleX(${flip})`,
              filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.35))",
            }}
          >
            <Petal color={colors[i % colors.length]} size={size} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Ornate gold divider that draws itself from the centre outwards. */
export const OrnateDivider: React.FC<{ delay?: number; width?: number }> = ({ delay = 0, width = 620 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 20 }, durationInFrames: 40 });
  const spin = interpolate(p, [0, 1], [-90, 0]);
  return (
    <svg width={width} height={60} viewBox="0 0 300 30" style={{ overflow: "visible" }}>
      <g opacity={p}>
        <path d="M150 15 L20 15" stroke={GOLD} strokeWidth={1.5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        <path d="M150 15 L280 15" stroke={GOLD} strokeWidth={1.5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        <path d="M120 15 C 110 5, 95 5, 88 15 C 95 25, 110 25, 120 15" fill="none" stroke={GOLD} strokeWidth={1.2} />
        <path d="M180 15 C 190 5, 205 5, 212 15 C 205 25, 190 25, 180 15" fill="none" stroke={GOLD} strokeWidth={1.2} />
        <circle cx={20} cy={15} r={2.5 * p} fill={GOLD} />
        <circle cx={280} cy={15} r={2.5 * p} fill={GOLD} />
        <circle cx={60} cy={15} r={1.6 * p} fill={GOLD} />
        <circle cx={240} cy={15} r={1.6 * p} fill={GOLD} />
      </g>
      <g transform={`translate(150 15) rotate(${spin}) scale(${p})`}>
        <path d="M0 -13 L9 0 L0 13 L-9 0 Z" fill={GOLD} />
        <path d="M0 -7 L5 0 L0 7 L-5 0 Z" fill={MAROON} />
        <circle r={2} fill={GOLD_LIGHT} />
      </g>
    </svg>
  );
};

/**
 * Shimmering gold text. (Uses colour + layered glow rather than background-clip:text,
 * which Chromium sometimes paints as a solid block inside animated layers.)
 */
export const goldText = (frame: number): React.CSSProperties => {
  const shimmer = (Math.sin(frame / 22) + 1) / 2;
  return {
    color: interpolateColors(shimmer, [0, 1], [GOLD, GOLD_LIGHT]),
    textShadow: `0 2px 0 ${GOLD_DEEP}, 0 0 ${14 + shimmer * 16}px rgba(255, 200, 100, ${0.35 + shimmer * 0.3}), 0 6px 14px rgba(0,0,0,0.55)`,
  };
};
