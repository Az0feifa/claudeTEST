import React from "react";
import { useCurrentFrame } from "remotion";
import { C } from "../theme";

/** Ondas de audio animadas para Apple Music. */
export const AudioWaves: React.FC<{ bars?: number; height?: number; color?: string; start?: number }> = ({ bars = 9, height = 150, color = C.coral, start = 0 }) => {
  const f = useCurrentFrame() - start;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, height }}>
      {Array.from({ length: bars }).map((_, i) => {
        const env = Math.min(1, Math.max(0, (f - i * 2) / 14));
        const h = (0.28 + 0.72 * Math.abs(Math.sin(f / 7 + i * 0.9) * Math.cos(f / 11 + i * 0.5))) * height * env;
        return <div key={i} style={{ width: 12, height: Math.max(6, h), borderRadius: 8, background: `linear-gradient(180deg, ${color}, #FF9FB0)`, opacity: 0.92 }} />;
      })}
    </div>
  );
};
