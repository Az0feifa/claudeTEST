import React from "react";
import { C } from "../theme";

export type IconKind = "music" | "arcade" | "tv";

const GRAD: Record<IconKind, [string, string, string]> = {
  music: ["#FF7A8E", C.coral, "#E01E3C"],
  arcade: ["#6FE0FF", C.arcade, "#0A7BFF"],
  tv: ["#C493FF", C.tv, "#7A3BD0"],
};
export const ICON_COLOR: Record<IconKind, string> = { music: C.coral, arcade: C.arcade, tv: C.tv };

const Glyph: React.FC<{ kind: IconKind }> = ({ kind }) => {
  if (kind === "music")
    return (
      <g fill="#fff">
        <ellipse cx="21" cy="47" rx="8" ry="6.4" transform="rotate(-18 21 47)" />
        <ellipse cx="42" cy="42" rx="8" ry="6.4" transform="rotate(-18 42 42)" />
        <rect x="26.5" y="17" width="4.6" height="30" rx="1.5" />
        <rect x="47.5" y="12" width="4.6" height="30" rx="1.5" />
        <polygon points="26.5,16 52.1,10.2 52.1,19.4 26.5,25.2" />
      </g>
    );
  if (kind === "arcade")
    return (
      <g fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 21 h26 a12 12 0 0 1 12 12 v3 a8 8 0 0 1 -14 5.2 l-2.6 -3.2 h-16.8 l-2.6 3.2 a8 8 0 0 1 -14 -5.2 v-3 a12 12 0 0 1 12 -12 z" />
        <path d="M20 29 v10 M15 34 h10" />
        <circle cx="44" cy="30.5" r="1.7" fill="#fff" />
        <circle cx="49.5" cy="35.5" r="1.7" fill="#fff" />
      </g>
    );
  return (
    <g>
      <rect x="11" y="15" width="42" height="29" rx="5.5" fill="none" stroke="#fff" strokeWidth="3.4" />
      <polygon points="28,23 28,36 40,29.5" fill="#fff" />
      <path d="M22 50 h20" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" />
    </g>
  );
};

/** Ícono 3D estilo Apple: tile squircle con degradado, brillo especular y glifo. */
export const AppIcon: React.FC<{ kind: IconKind; size: number; glow?: number; style?: React.CSSProperties }> = ({ kind, size, glow = 0, style }) => {
  const [a, b, c] = GRAD[kind];
  const id = `ic-${kind}`;
  return (
    <div
      style={{
        width: size, height: size, borderRadius: size * 0.235, position: "relative",
        boxShadow: `0 ${size * 0.1}px ${size * 0.22}px ${ICON_COLOR[kind]}55, 0 ${size * 0.02}px ${size * 0.05}px rgba(0,0,0,0.12)` +
          (glow > 0 ? `, 0 0 ${size * 0.5 * glow}px ${size * 0.08 * glow}px ${ICON_COLOR[kind]}aa, 0 0 ${size * 1.1 * glow}px ${ICON_COLOR[kind]}66` : ""),
        ...style,
      }}
    >
      <svg width={size} height={size} viewBox="0 0 64 64" style={{ borderRadius: size * 0.235, display: "block" }}>
        <defs>
          <linearGradient id={`${id}-g`} x1="0.2" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor={a} />
            <stop offset="55%" stopColor={b} />
            <stop offset="100%" stopColor={c} />
          </linearGradient>
          <linearGradient id={`${id}-h`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fff" stopOpacity={0.55} />
            <stop offset="55%" stopColor="#fff" stopOpacity={0.0} />
          </linearGradient>
        </defs>
        <rect width="64" height="64" fill={`url(#${id}-g)`} />
        <ellipse cx="32" cy="6" rx="40" ry="30" fill={`url(#${id}-h)`} />
        <Glyph kind={kind} />
        <rect x="0.6" y="0.6" width="62.8" height="62.8" rx="14.4" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.2" />
      </svg>
    </div>
  );
};
