import React from "react";
import { spring, useCurrentFrame, useVideoConfig, interpolate } from "remotion";

type Direction = "up" | "down" | "left" | "right" | "scale" | "blur";

/**
 * Springs its children into place, then keeps them gently "breathing"
 * so nothing on screen is ever fully static.
 */
export const SpringIn: React.FC<{
  delay?: number;
  from?: Direction;
  distance?: number;
  float?: boolean;
  damping?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ delay = 0, from = "up", distance = 80, float = true, damping = 14, style, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping, mass: 0.8, stiffness: 120 } });
  const opacity = interpolate(p, [0, 0.6], [0, 1], { extrapolateRight: "clamp" });

  let transform = "";
  let filter: string | undefined;
  const d = (1 - p) * distance;
  if (from === "up") transform = `translateY(${d}px)`;
  if (from === "down") transform = `translateY(${-d}px)`;
  if (from === "left") transform = `translateX(${-d}px)`;
  if (from === "right") transform = `translateX(${d}px)`;
  if (from === "scale") transform = `scale(${interpolate(p, [0, 1], [0.6, 1])})`;
  if (from === "blur") {
    transform = `scale(${interpolate(p, [0, 1], [1.15, 1])})`;
    const b = (1 - p) * 14;
    // Only set a filter while it is visible: an idle filter/will-change layer can drop out of frames in headless renders.
    filter = b > 0.05 ? `blur(${b}px)` : undefined;
  }

  const t = Math.max(0, frame - delay) / fps;
  const drift = float ? Math.sin(t * 1.4 + delay) * 4 : 0;

  return (
    <div
      style={{
        opacity,
        transform: `${transform} translateY(${drift}px)`,
        filter,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Each word springs in one after another. */
export const SpringWords: React.FC<{
  text: string;
  delay?: number;
  stagger?: number;
  style?: React.CSSProperties;
}> = ({ text, delay = 0, stagger = 4, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 0.28em", ...style }}>
      {words.map((w, i) => {
        const p = spring({ frame: frame - delay - i * stagger, fps, config: { damping: 12, stiffness: 140 } });
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: interpolate(p, [0, 0.5], [0, 1], { extrapolateRight: "clamp" }),
              transform: `translateY(${(1 - p) * 40}px) rotate(${(1 - p) * 6}deg)`,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

/** Shrinks the font size for long strings so names never overflow. */
export const fitSize = (text: string, base: number, maxWidth: number, charWidth = 0.55) => {
  const longestLine = Math.max(...text.split("\n").map((l) => [...l].length), 1);
  return Math.min(base, maxWidth / (longestLine * charWidth));
};
