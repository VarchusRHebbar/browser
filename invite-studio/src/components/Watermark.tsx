import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

export const Watermark: React.FC<{ show: boolean; color: string; fontFamily: string }> = ({
  show,
  color,
  fontFamily,
}) => {
  const frame = useCurrentFrame();
  if (!show) return null;
  const opacity = interpolate(frame, [10, 40], [0, 0.6], { extrapolateRight: "clamp", extrapolateLeft: "clamp" });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "flex-end", padding: "0 96px 88px 0", pointerEvents: "none" }}>
      <div style={{ color, fontFamily, fontSize: 24, letterSpacing: 2, opacity }}>Made by Vachu Studio</div>
    </AbsoluteFill>
  );
};
