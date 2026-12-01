import React from "react";
import { Audio, interpolate, staticFile, useVideoConfig } from "remotion";

/** Optional background track with 1.5s fade in and 2s fade out. Loops if shorter than the video. */
export const BackgroundMusic: React.FC<{ src?: string; volume: number }> = ({ src, volume }) => {
  const { durationInFrames, fps } = useVideoConfig();
  if (!src || !src.trim()) return null;
  const fadeIn = fps * 1.5;
  const fadeOut = fps * 2;
  return (
    <Audio
      src={staticFile(src)}
      loop
      volume={(f) =>
        interpolate(f, [0, fadeIn, durationInFrames - fadeOut, durationInFrames], [0, volume, volume, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      }
    />
  );
};
