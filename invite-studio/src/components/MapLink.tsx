import React from "react";
import { SpringIn } from "./SpringIn";

/** "https://maps.app.goo.gl/AbC123?g_st=iw" -> "maps.app.goo.gl/AbC123" */
export const shortenUrl = (url: string) => {
  const noProto = url.trim().replace(/^https?:\/\//i, "").replace(/^www\./i, "");
  const noQuery = noProto.split(/[?#]/)[0].replace(/\/$/, "");
  return noQuery.length > 34 ? noQuery.slice(0, 32) + "…" : noQuery;
};

export const MapLink: React.FC<{
  url?: string;
  color: string;
  background: string;
  border: string;
  fontFamily: string;
  holeColor?: string;
  delay?: number;
}> = ({ url, color, background, border, fontFamily, holeColor = "#fff", delay = 30 }) => {
  if (!url || !url.trim()) return null;
  return (
    <SpringIn delay={delay} from="scale">
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          padding: "18px 34px",
          borderRadius: 999,
          background,
          border: `2px solid ${border}`,
          color,
          fontFamily,
          fontSize: 34,
        }}
      >
        <svg width="34" height="42" viewBox="0 0 24 30">
          <path
            d="M12 0C5.4 0 0 5.2 0 11.7 0 20.5 12 30 12 30s12-9.5 12-18.3C24 5.2 18.6 0 12 0z"
            fill={color}
          />
          <circle cx="12" cy="11.5" r="4.5" fill={holeColor} />
        </svg>
        <span>{shortenUrl(url)}</span>
      </div>
    </SpringIn>
  );
};
