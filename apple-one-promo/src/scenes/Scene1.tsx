import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { AnimatedWords } from "../components/AnimatedWords";
import { AppIcon, IconKind } from "../components/Icons";
import { C, FONT } from "../theme";
import { clamp01, SPR_ICON, sp, whipEase } from "../motion";

const ICONS: IconKind[] = ["music", "arcade", "tv"];

/** Escena 1 — HOOK cinético. 0–70: "¿QUÉ ES APPLE ONE?" · 70–150: promesa + 3 íconos orbitando con DOF. */
export const Scene1: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Línea 1 se "traga" la cámara: zoom en Z hacia el texto y se disuelve (58–74)
  const zt = whipEase(clamp01((f - 58) / 16));
  const l1Scale = 1 + 4.2 * zt;
  const l1Op = 1 - clamp01((zt - 0.15) / 0.6);
  const l1Blur = 40 * zt;

  // Línea 2 llega desde el fondo del túnel: scale 0.55 → 1 (z push)
  const l2t = Easing.out(Easing.exp)(clamp01((f - 66) / 26));
  const l2Scale = 0.55 + 0.45 * l2t;

  return (
    <AbsoluteFill style={{ fontFamily: FONT }}>
      {/* Íconos orbitando (3D) */}
      <AbsoluteFill style={{ perspective: 1200, perspectiveOrigin: "50% 50%" }}>
        <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d" }}>
          {ICONS.map((k, i) => {
            const a = (i / 3) * Math.PI * 2 + (f - 60) * 0.03 + 0.6;
            const x = Math.cos(a) * 400;
            const y = Math.sin(a) * 640 * 0.62 + Math.sin(f / 22 + i) * 14;
            const z = Math.sin(a) * 420;
            const dof = Math.abs(z) / 420; // 0 = en foco
            const appear = sp(f, fps, SPR_ICON, 62 + i * 5);
            const wig = Math.sin(f / 15 + i) * 8;
            return (
              <div
                key={k}
                style={{
                  position: "absolute", left: 540, top: 960, width: 0, height: 0,
                  transform: `translate3d(${x}px, ${y}px, ${z}px) scale(${Math.max(0, appear)}) rotateZ(${wig}deg)`,
                  filter: `blur(${dof * 9}px)`,
                  opacity: clamp01((f - 60) / 6),
                }}
              >
                <div style={{ position: "absolute", left: -125, top: -125 }}>
                  <AppIcon kind={k} size={250} glow={0.35 * (1 - dof)} />
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>

      {/* Línea 1 */}
      {f < 80 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", transform: `scale(${l1Scale})`, opacity: l1Op, filter: l1Blur > 0.5 ? `blur(${l1Blur}px)` : undefined }}>
          <AnimatedWords
            fontSize={228}
            lineHeight={0.92}
            start={2}
            lines={[{ text: "¿QUÉ ES" }, { text: "APPLE" }, { text: "ONE?" }]}
          />
        </AbsoluteFill>
      )}

      {/* Línea 2 */}
      {f >= 66 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", transform: `scale(${l2Scale})` }}>
          <AnimatedWords
            fontSize={132}
            lineHeight={0.98}
            start={70}
            stagger={3}
            lines={[
              { text: "TUS 3" },
              { text: "SERVICIOS" },
              { text: "FAVORITOS" },
              { text: "DE APPLE." },
              { text: "EN UN SOLO", color: C.blue, size: 1.1 },
              { text: "PLAN.", color: C.purple, size: 1.25 },
            ]}
          />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
