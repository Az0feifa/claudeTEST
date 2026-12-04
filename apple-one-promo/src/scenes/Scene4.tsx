import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { AnimatedWords } from "../components/AnimatedWords";
import { GlassCard, Tint } from "../components/GlassCard";
import { AppIcon, IconKind } from "../components/Icons";
import { C, FONT } from "../theme";
import { clamp01, SPR_CARD, SPR_ICON, sp } from "../motion";

const P = 1200;
/** Capa 3D con compensación de escala para conservar el layout exacto y ganar parallax. */
const Layer: React.FC<{ z: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ z, children, style }) => {
  const f = useCurrentFrame();
  // parallax 2D (sin preserve-3d: el 3D por software causaba parpadeo de tiles)
  const k = z / 130;
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate(${Math.sin(f / 120) * 9 * k}px, ${Math.cos(f / 140) * 6 * k}px)`, ...style }}>{children}</div>
  );
};

const IMPACT = 42; // frame local del golpe (global 724 = beat 17)

const PRICE_SIZE = 128;
const PriceText: React.FC<{ color: string; style?: React.CSSProperties }> = ({ color, style }) => (
  <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: PRICE_SIZE, letterSpacing: "-0.045em", lineHeight: 1, color, whiteSpace: "nowrap", ...style }}>₡2.000 al mes</div>
);

const ROWS: { kind: IconKind; tint: Tint; top: number; h: number; title: string; hi: string; det: string }[] = [
  { kind: "music", tint: "pink", top: 643, h: 230, title: "APPLE MUSIC", hi: "+100 millones de canciones", det: "Sin anuncios • Descargas • Audio Espacial" },
  { kind: "arcade", tint: "sky", top: 898, h: 226, title: "APPLE ARCADE", hi: "+200 juegos", det: "Sin anuncios • Sin compras dentro de la app" },
  { kind: "tv", tint: "lav", top: 1148, h: 230, title: "APPLE TV", hi: "Apple Originals: series y películas", det: "Estrenos semanales • Sin anuncios" },
];

const Row: React.FC<{ row: (typeof ROWS)[number]; i: number }> = ({ row, i }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = 85 + i * 5; // beat 18
  const p = sp(f, fps, SPR_CARD, start);
  const ip = Math.max(0, sp(f, fps, SPR_ICON, start + 4));
  const wig = Math.sin(f / 15 + i) * 8;
  return (
    <div
      style={{
        position: "absolute", left: 115, top: row.top, width: 850, height: row.h,
        transform: `translateY(${(1 - p) * 140}px) scale(${0.82 + 0.18 * p})`,
        opacity: clamp01(p * 2.5), filter: `blur(${(1 - clamp01(p)) * 10}px)`,
      }}
    >
      <GlassCard tint={row.tint} radius={70} style={{ width: "100%", height: "100%" }}>
        <div style={{ position: "absolute", left: 50, top: "50%", transform: `translateY(-50%) scale(${ip}) rotateZ(${wig}deg)` }}>
          <AppIcon kind={row.kind} size={125} />
        </div>
        <div style={{ position: "absolute", left: 207, top: "18%", bottom: "18%", width: 2, background: "rgba(60,60,67,0.35)" }} />
        <div style={{ position: "absolute", left: 250, right: 24, top: 0, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 4, fontFamily: FONT }}>
          <div style={{ fontSize: 46, fontWeight: 800, letterSpacing: "-0.02em", color: C.ink, lineHeight: 1.1 }}>{row.title}</div>
          <div style={{ fontSize: 35, fontWeight: 500, letterSpacing: "-0.02em", color: C.sub, lineHeight: 1.12, whiteSpace: "nowrap" }}>{row.hi}</div>
          <div style={{ fontSize: 28, fontWeight: 500, letterSpacing: "-0.01em", color: C.sub, lineHeight: 1.2, whiteSpace: "nowrap", opacity: 0.92 }}>{row.det}</div>
        </div>
      </GlassCard>
    </div>
  );
};

/** Escena 4 — placa final (layout de la imagen de referencia) con Impact Slam en el precio y CTA con Deep Glow. */
export const Scene4: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Pull-back de cámara + parallax
  const pb = 1 - Math.pow(1 - clamp01((f - 6) / 80), 3);
  const camScale = 1 + 0.07 * (1 - pb);
  const rotY = Math.sin(f / 120) * 0.8 * pb;
  const rotX = Math.cos(f / 140) * 0.4 * pb;
  const d = f - IMPACT;
  const shake = d >= 0 && d < 22 ? Math.exp(-d / 6) : 0;
  const shx = Math.sin(d * 2.3) * 12 * shake;
  const shy = Math.cos(d * 2.9) * 14 * shake;

  // Price slam
  const fallT = clamp01((f - 32) / (IMPACT - 32));
  const falling = f < IMPACT;
  const priceScale = falling ? 2.4 - 1.4 * Math.pow(fallT, 3) : 1 - 0.1 * Math.exp(-d / 9) * Math.sin(d * 0.48);
  const priceOpacity = clamp01((f - 32) / 3);
  const priceBlur = falling ? 14 * (1 - fallT) : 0;
  const ghostT = clamp01(d / 24);
  const ghostScale = 1 + 0.65 * (1 - Math.pow(1 - ghostT, 2));
  const ghostOp = d >= 0 ? 0.7 * (1 - ghostT) : 0;
  const ringT = clamp01(d / 24);

  // CTA
  const ctaP = sp(f, fps, SPR_ICON, 127);
  const pulse = 1.02 + 0.02 * Math.sin(f / 9);
  const shimmer = ((f - 135) % 96) / 56; // 0..1 cruza; >1 espera
  const glow = 0.6 + 0.4 * Math.sin(f / 10);

  return (
    <AbsoluteFill style={{ fontFamily: FONT, transform: `scale(${camScale}) translate(${shx}px, ${shy}px)` }}>
      <AbsoluteFill>
        <div style={{ position: "absolute", inset: 0 }}>
          {/* Título */}
          <Layer z={70}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 262 }}>
              <AnimatedWords fontSize={66} weight={800} start={2} lines={[{ text: "3 ESPACIOS DISPONIBLES" }]} letterSpacing="-0.03em" />
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 362 }}>
              <AnimatedWords fontSize={56} weight={500} color={C.sub} start={14} accentOffset={1} letterSpacing="-0.02em" lines={[{ text: "Apple One Familiar" }]} />
            </div>
          </Layer>

          {/* Precio: ghost + ring + texto */}
          <Layer z={130}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 458, height: PRICE_SIZE, display: "flex", justifyContent: "center", alignItems: "center" }}>
              {d >= 0 && d < 24 && (
                <>
                  <div style={{ position: "absolute", transform: `scale(${ghostScale})`, opacity: ghostOp, filter: "blur(8px)" }}>
                    <PriceText color="#B45CFF" />
                  </div>
                  <div style={{ position: "absolute", transform: `scale(${1 + 0.4 * (1 - Math.pow(1 - ghostT, 2))})`, opacity: ghostOp * 0.7, filter: "blur(10px)" }}>
                    <PriceText color="#FF5C9D" />
                  </div>
                  <div style={{ position: "absolute", width: 360, height: 360, borderRadius: "50%", border: `7px solid rgba(255,255,255,0.95)`, boxShadow: `0 0 40px ${C.purple}88, inset 0 0 40px ${C.purple}44`, transform: `scale(${0.15 + 3.6 * (1 - Math.pow(1 - ringT, 3))})`, opacity: 0.9 * (1 - ringT) }} />
                </>
              )}
              <div style={{ transform: `scale(${priceScale})`, opacity: priceOpacity, filter: priceBlur > 0.4 ? `blur(${priceBlur}px)` : undefined }}>
                <PriceText color={C.ink} />
              </div>
            </div>
          </Layer>

          {/* Tarjetas en cascada */}
          <Layer z={0}>
            {ROWS.map((r, i) => (
              <Row key={r.title} row={r} i={i} />
            ))}
          </Layer>

          {/* Línea de confianza */}
          <Layer z={30}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 1405 }}>
              <AnimatedWords fontSize={31} weight={500} color={C.sub} letterSpacing="-0.012em" start={106} accentOffset={2}
                lines={[{ text: "Tu propia Cuenta de Apple. Sin compartir contraseñas." }]} />
            </div>
          </Layer>

          {/* CTA */}
          <Layer z={90}>
            <div
              style={{
                position: "absolute", left: 149, top: 1496, width: 782, height: 118,
                transform: `scale(${Math.max(0, ctaP) * pulse})`, opacity: clamp01(ctaP * 3),
              }}
            >
              {/* Deep Glow */}
              <div style={{ position: "absolute", inset: -30, borderRadius: 100, background: `linear-gradient(90deg, ${C.pink}, ${C.lav}, ${C.sky})`, filter: "blur(40px)", opacity: 0.55 + 0.35 * glow }} />
              <GlassCard tint="pink" radius={59} style={{ width: "100%", height: "100%", background: `linear-gradient(100deg, rgba(255,190,215,0.95) 0%, rgba(214,190,255,0.95) 55%, rgba(190,200,255,0.95) 100%)` }} shine={shimmer <= 1 ? -30 + shimmer * 130 : 200}>
                <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 43, fontWeight: 800, letterSpacing: "-0.02em", color: C.ink }}>
                  Escríbame para más información
                </div>
              </GlassCard>
            </div>
          </Layer>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
