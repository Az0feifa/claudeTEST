import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { AnimatedWords } from "../components/AnimatedWords";
import { C, FONT } from "../theme";
import { clamp01 } from "../motion";

const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);

/** Escena 3 — seguridad: candado con SVG trim paths + Deep Glow, mensaje de privacidad. */
export const Scene3: React.FC = () => {
  const f = useCurrentFrame();
  const draw = (a: number, b: number) => 1 - easeOut((f - a) / (b - a));
  const bodyOff = draw(4, 34);
  const shackleOff = draw(14, 48);
  const keyOff = draw(34, 52);
  const fill = clamp01((f - 40) / 14);
  const pulse = 0.65 + 0.35 * Math.sin(f / 9);
  const glow = clamp01((f - 38) / 10) * pulse;
  const flash = Math.max(0, 1 - Math.abs(f - 46) / 7);
  const lineW = clamp01((f - 70) / 22);
  return (
    <AbsoluteFill style={{ fontFamily: FONT, alignItems: "center" }}>
      <div style={{ position: "absolute", top: 340, width: 300, height: 340, filter: `drop-shadow(0 0 ${28 * glow}px ${C.blue}aa) drop-shadow(0 0 ${70 * glow}px ${C.purple}88)` }}>
        <svg viewBox="0 0 100 114" width="300" height="342" style={{ overflow: "visible" }}>
          <defs>
            <linearGradient id="lockg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={C.blue} />
              <stop offset="55%" stopColor={C.purple} />
              <stop offset="100%" stopColor={C.coral} />
            </linearGradient>
          </defs>
          <rect x="10" y="48" width="80" height="60" rx="15" fill={C.blue} fillOpacity={0.14 * fill} />
          <rect x="10" y="48" width="80" height="60" rx="15" fill="none" stroke="url(#lockg)" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={bodyOff} />
          <path d="M27 48 V32 a23 23 0 0 1 46 0 V48" fill="none" stroke="url(#lockg)" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={shackleOff} />
          <path d="M50 70 v14" stroke="url(#lockg)" strokeWidth="6" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={keyOff} />
          <circle cx="50" cy="68" r="5.5" fill="none" stroke="url(#lockg)" strokeWidth="5" pathLength={1} strokeDasharray="1" strokeDashoffset={keyOff} />
          <rect x="10" y="48" width="80" height="60" rx="15" fill="#fff" opacity={flash * 0.55} />
        </svg>
      </div>
      <div style={{ position: "absolute", top: 760, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
        <AnimatedWords fontSize={124} lineHeight={1} start={20} lines={[{ text: "Tu propia" }, { text: "Cuenta de Apple." }]} />
        <div>
          <AnimatedWords fontSize={104} lineHeight={1} start={50} accentOffset={1}
            lines={[{ text: "Sin compartir" , sweep: { at: 68, flash: C.purple, to: C.blue, stagger: 6 } }, { text: "contraseñas.", sweep: { at: 80, flash: C.purple, to: C.blue, stagger: 6 } }]} />
          <div style={{ margin: "6px auto 0", width: 640 * lineW, height: 9, borderRadius: 5, background: `linear-gradient(90deg, ${C.blue}, ${C.purple}, ${C.coral})`, boxShadow: `0 0 26px ${C.purple}99`, opacity: lineW }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
