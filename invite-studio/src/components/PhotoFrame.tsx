import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

/** Optional photo in a framed circle that springs in and slowly zooms. */
export const PhotoFrame: React.FC<{
  src: string;
  size: number;
  ringColor: string;
  ringColor2?: string;
  glow?: string;
  delay?: number;
}> = ({ src, size, ringColor, ringColor2 = ringColor, glow, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const p = spring({ frame: frame - delay, fps, config: { damping: 15 } });
  const zoom = interpolate(frame, [0, durationInFrames], [1.05, 1.22]);
  const spin = (frame / fps) * 12;
  const ring = Math.round(size * 0.035);

  return (
    <div
      style={{
        width: size,
        height: size,
        position: "relative",
        transform: `scale(${interpolate(p, [0, 1], [0.4, 1])})`,
        opacity: p,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: -ring * 1.6,
          borderRadius: "50%",
          background: `conic-gradient(from ${spin}deg, ${ringColor}, ${ringColor2}, ${ringColor}, ${ringColor2}, ${ringColor})`,
          boxShadow: glow ? `0 0 ${size * 0.12}px ${glow}` : undefined,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: -ring * 0.4,
          borderRadius: "50%",
          background: "rgba(255,255,255,0.85)",
        }}
      />
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", overflow: "hidden" }}>
        <Img
          src={staticFile(src)}
          style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }}
        />
      </div>
    </div>
  );
};
