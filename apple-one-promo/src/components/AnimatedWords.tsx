import React from "react";
import { interpolateColors, useCurrentFrame, useVideoConfig } from "remotion";
import { ACCENTS, C, FONT } from "../theme";
import { clamp01, SPR_TEXT, sp } from "../motion";

export type Line = {
  text: string;
  color?: string; // color final
  weight?: number;
  size?: number; // multiplicador del fontSize
  sweep?: { at: number; flash: string; to: string; stagger?: number }; // barrido de color posterior
};

type Props = {
  lines: Line[];
  start?: number; // frame local donde empieza
  stagger?: number;
  fontSize: number;
  weight?: number;
  color?: string;
  align?: "center" | "left";
  lineHeight?: number;
  letterSpacing?: string;
  accentOffset?: number;
  style?: React.CSSProperties;
};

/**
 * Text Animator: palabra por palabra (stagger 3f), spring con rebote desde
 * translateY(55px) / scale(.85) / blur(14px), onda de color de acento Apple
 * que se asienta en el color final. Cada línea lleva una máscara con borde
 * difuminado (Fast Box Blur) para que nunca haya un corte duro.
 */
export const AnimatedWords: React.FC<Props> = ({
  lines, start = 0, stagger = 3, fontSize, weight = 900, color = C.ink,
  align = "center", lineHeight = 1, letterSpacing = "-0.035em", accentOffset = 0, style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  let gi = 0;
  const pad = 0.24; // em de padding vertical dentro de la máscara
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: align === "center" ? "center" : "flex-start", fontFamily: FONT, ...style }}>
      {lines.map((line, li) => {
        const words = line.text.split(" ");
        const fs = fontSize * (line.size ?? 1);
        // la máscara solo hace falta durante la entrada; en reposo se quita (evita tiles que parpadean)
        const settled = frame > start + (gi + words.length) * stagger + 70;
        return (
          <div
            key={li}
            style={{
              display: "flex", gap: `${fs * 0.26}px`, justifyContent: align === "center" ? "center" : "flex-start",
              padding: `${pad * fs}px 0.12em`, margin: `${(lineHeight - 1) * fs * 0.5 - pad * fs}px 0`,
              ...(settled ? {} : {
                WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)",
                maskImage: "linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)",
              }),
              whiteSpace: "nowrap",
            }}
          >
            {words.map((w, wi) => {
              const idx = gi++;
              const f = frame - start - idx * stagger;
              const p = sp(f, fps, SPR_TEXT);
              const lin = clamp01(f / 46);
              const accent = ACCENTS[(li + accentOffset) % 3];
              const final = line.color ?? color;
              let col = interpolateColors(lin, [0, 0.3, 1], [accent, accent, final]);
              if (line.sweep) {
                const s0 = line.sweep.at + wi * (line.sweep.stagger ?? 5);
                col = interpolateColors(frame, [s0 - 1, s0 + 8, s0 + 24], [col, line.sweep.flash, line.sweep.to]);
              }
              return (
                <span
                  key={wi}
                  style={{
                    display: "inline-block",
                    fontSize: fs, fontWeight: line.weight ?? weight, lineHeight: 1, letterSpacing,
                    color: col,
                    transform: `translateY(${55 * (1 - p)}px) scale(${0.85 + 0.15 * p})`,
                    filter: p < 0.985 ? `blur(${14 * (1 - clamp01(p))}px)` : undefined,
                    opacity: clamp01(p * 2.2),
                  }}
                >
                  {w}
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};
