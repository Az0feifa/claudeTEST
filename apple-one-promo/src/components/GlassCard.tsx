import React from "react";
import { C } from "../theme";

export type Tint = "pink" | "sky" | "lav";
const TINT: Record<Tint, string> = {
  pink: `linear-gradient(135deg, rgba(255,209,220,0.75) 0%, rgba(255,255,255,0.62) 55%, rgba(224,195,252,0.55) 100%)`,
  sky: `linear-gradient(135deg, rgba(194,233,251,0.8) 0%, rgba(255,255,255,0.62) 55%, rgba(224,195,252,0.45) 100%)`,
  lav: `linear-gradient(135deg, rgba(224,195,252,0.8) 0%, rgba(255,255,255,0.62) 55%, rgba(194,233,251,0.5) 100%)`,
};

/** Liquid Glass: blur, relleno translúcido, borde especular, sombra profunda y brillo interno. */
export const GlassCard: React.FC<{
  tint: Tint; radius?: number; style?: React.CSSProperties; children?: React.ReactNode; shine?: number;
}> = ({ tint, radius = 64, style, children, shine }) => (
  <div
    style={{
      position: "relative", borderRadius: radius, overflow: "hidden",
      background: `${TINT[tint]}, rgba(255,255,255,0.65)`,
      // backdrop-filter eliminado: provoca tiles/cuadros que parpadean en el render por software (Chromium headless)
      border: "1.5px solid rgba(255,255,255,0.9)",
      boxShadow:
        "0 30px 70px rgba(80,70,140,0.18), 0 8px 24px rgba(80,70,140,0.10), inset 0 2px 10px rgba(255,255,255,0.8), inset 0 -10px 30px rgba(255,255,255,0.25)",
      ...style,
    }}
  >
    {/* reflejo superior curvo */}
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: "38%", background: "linear-gradient(180deg, rgba(255,255,255,0.55), rgba(255,255,255,0))", pointerEvents: "none" }} />
    {shine !== undefined && (
      <div
        style={{
          position: "absolute", top: "-20%", bottom: "-20%", width: "22%", left: `${shine}%`,
          transform: "skewX(-22deg)", background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.85), rgba(255,255,255,0))",
          mixBlendMode: "overlay", pointerEvents: "none",
        }}
      />
    )}
    {children}
  </div>
);
export { C };
