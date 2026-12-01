import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const IVORY = "#FBF6EF";
export const BLUSH = "#F2C6C2";
export const BLUSH_DEEP = "#D89A98";
export const ROSE_TEXT = "#6E4E4C";
export const SAGE = "#A7B59E";

/** Ivory paper with drifting blush watercolour blobs. */
export const IvoryBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const blob = (x: number, y: number, r: number, c: string, s: number) => (
    <div
      style={{
        position: "absolute",
        left: x + Math.sin(t * 0.3 * s) * 40,
        top: y + Math.cos(t * 0.25 * s) * 50,
        width: r,
        height: r,
        borderRadius: "50%",
        background: c,
        filter: "blur(90px)",
        opacity: 0.55,
      }}
    />
  );
  return (
    <AbsoluteFill style={{ background: `linear-gradient(170deg, #FFFDF9 0%, ${IVORY} 55%, #F7EAE2 100%)`, overflow: "hidden" }}>
      {blob(-200, -150, 700, BLUSH, 1)}
      {blob(600, 1350, 750, BLUSH, 1.3)}
      {blob(700, 300, 420, "#F8DCD4", 0.8)}
      {blob(-150, 1100, 380, "#E9EFE3", 1.1)}
    </AbsoluteFill>
  );
};

/**
 * Botanical line-art sprig (stem, leaves, a rose bloom) that draws itself.
 * All paths use pathLength=1 so strokeDashoffset animates 0..1.
 */
export const FloralSprig: React.FC<{
  delay?: number;
  size?: number;
  color?: string;
  style?: React.CSSProperties;
  flip?: boolean;
  rotate?: number;
}> = ({ delay = 0, size = 420, color = BLUSH_DEEP, style, flip, rotate = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = interpolate(frame - delay, [0, fps * 2.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ease = 1 - Math.pow(1 - p, 3);
  const sway = Math.sin(frame / fps * 0.9 + delay) * 2.5;
  const line = (d: string, w = 1.6, c = color, start = 0) => {
    const local = Math.min(1, Math.max(0, (ease - start) / (1 - start)));
    return <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - local} />;
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      style={{ position: "absolute", transform: `rotate(${rotate + sway}deg) scaleX(${flip ? -1 : 1})`, transformOrigin: "10% 90%", ...style }}
    >
      {line("M10 195 C 40 150, 60 110, 110 70 C 130 55, 150 45, 170 40")}
      {line("M45 150 C 30 135, 25 115, 32 100 C 48 112, 52 132, 45 150 Z", 1.3, SAGE, 0.15)}
      {line("M70 118 C 62 98, 66 80, 78 70 C 88 86, 84 106, 70 118 Z", 1.3, SAGE, 0.25)}
      {line("M62 132 C 82 130, 98 138, 106 152 C 86 156, 70 148, 62 132 Z", 1.3, SAGE, 0.3)}
      {line("M100 82 C 112 96, 130 100, 145 96 C 136 82, 116 76, 100 82 Z", 1.3, SAGE, 0.35)}
      {line("M170 40 m -12 0 a 12 12 0 1 0 24 0 a 12 12 0 1 0 -24 0", 1.6, color, 0.45)}
      {line("M170 40 m -6 0 a 6 6 0 1 1 12 0 a 4 4 0 1 1 -8 0", 1.4, color, 0.6)}
      {line("M160 30 C 150 18, 162 10, 172 18 C 182 8, 196 18, 184 30", 1.4, color, 0.55)}
      {line("M158 48 C 150 62, 166 66, 172 56 C 180 66, 194 58, 184 48", 1.4, color, 0.6)}
      {line("M125 60 m -5 0 a 5 5 0 1 0 10 0 a 5 5 0 1 0 -10 0", 1.2, color, 0.7)}
      {line("M138 50 m -3 0 a 3 3 0 1 0 6 0 a 3 3 0 1 0 -6 0", 1.2, color, 0.75)}
    </svg>
  );
};

/** Thin hairline that grows from the centre. */
export const Hairline: React.FC<{ delay?: number; width?: number; color?: string }> = ({ delay = 0, width = 360, color = BLUSH_DEEP }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 22 } });
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
      <div style={{ width: (width / 2) * p, height: 2, background: color }} />
      <div style={{ width: 12, height: 12, transform: `rotate(45deg) scale(${p})`, border: `2px solid ${color}` }} />
      <div style={{ width: (width / 2) * p, height: 2, background: color }} />
    </div>
  );
};
