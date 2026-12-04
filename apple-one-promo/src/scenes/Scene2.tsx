import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { AnimatedWords, Line } from "../components/AnimatedWords";
import { AudioWaves } from "../components/Wave";
import { GlassCard, Tint } from "../components/GlassCard";
import { AppIcon, ICON_COLOR, IconKind } from "../components/Icons";
import { WhipFilter } from "../components/Whip";
import { C, FONT } from "../theme";
import { bell, clamp01, SPR_ICON, sp, whipEase } from "../motion";

const SUB = 130; // frames por sub-escena
const GAP_X = 1500;
const GAP_Z = 350;

type Item = {
  kind: IconKind; tint: Tint; title: string; hi: Line[]; hiSize: number; details: string; detailSize: number;
};
const ITEMS: Item[] = [
  { kind: "music", tint: "pink", title: "APPLE MUSIC", hi: [{ text: "+100 millones" }, { text: "de canciones" }], hiSize: 116, details: "Sin anuncios • Descargas • Audio Espacial", detailSize: 37 },
  { kind: "arcade", tint: "sky", title: "APPLE ARCADE", hi: [{ text: "+200" , size: 1.45}, { text: "juegos", size: 1.45 }], hiSize: 116, details: "Sin anuncios • Sin compras dentro de la app", detailSize: 36 },
  { kind: "tv", tint: "lav", title: "APPLE TV", hi: [{ text: "Apple Originals:", size: 1.12 }, { text: "series y películas" }], hiSize: 84, details: "Estrenos semanales • Sin anuncios", detailSize: 38 },
];

const ServiceCard: React.FC<{ item: Item; index: number; p: number }> = ({ item, index, p }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rf = f - index * SUB; // frame relativo a esta sub-escena
  const dist = Math.abs(index - p);
  const dof = Math.min(16, dist * 18); // desenfoque según distancia en Z
  const col = ICON_COLOR[item.kind];
  const iconIn = Math.max(0, sp(rf, fps, SPR_ICON, 6));
  const wig = Math.sin(f / 15 + index) * 8;
  const glow = item.kind === "tv" ? 0.7 + 0.3 * Math.sin(f / 12) + Math.max(0, 1 - Math.abs(rf - 14) / 10) : 0.18;
  const visible = rf > -40 && rf < SUB + 40;
  if (!visible) return null;
  return (
    <div
      style={{
        position: "absolute", left: 540 - 480, top: 960 - 540, width: 960, height: 1080,
        transform: `translate3d(${index * GAP_X}px, ${Math.sin(f / 35 + index) * 10}px, ${-index * GAP_Z}px) rotateY(${Math.sin(f / 50 + index) * 5}deg) rotateX(${Math.cos(f / 60 + index) * 2.5}deg)`,
        filter: dof > 0.3 ? `blur(${dof}px)` : undefined,
      }}
    >
      <GlassCard tint={item.tint} radius={90} style={{ width: "100%", height: "100%" }} shine={((rf * 2.2) % 260) - 60}>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 22, fontFamily: FONT }}>
          {/* Ícono + ondas */}
          <div style={{ display: "flex", alignItems: "center", gap: 34, height: 270 }}>
            {item.kind === "music" && <div style={{ transform: "scaleX(-1)" }}><AudioWaves bars={5} height={170} start={index * SUB + 10} /></div>}
            <div style={{ transform: `scale(${iconIn}) rotateZ(${wig}deg)` }}>
              <div style={{ position: "absolute", width: 360, height: 360, left: -55, top: -55, borderRadius: "50%", background: `radial-gradient(circle, ${col}44 0%, ${col}00 65%)`, opacity: 0.8 }} />
              <AppIcon kind={item.kind} size={250} glow={glow} />
            </div>
            {item.kind === "music" && <AudioWaves bars={5} height={170} start={index * SUB + 10} />}
          </div>
          <AnimatedWords fontSize={98} start={index * SUB + 8} accentOffset={index} lines={[{ text: item.title }]} />
          <div style={{ width: 120, height: 6, borderRadius: 3, background: col, opacity: clamp01((rf - 20) / 10) * 0.9 }} />
          <AnimatedWords fontSize={item.hiSize} lineHeight={0.96} start={index * SUB + 24} accentOffset={index + 1}
            lines={item.hi.map((l) => ({ ...l, color: col }))} />
          <AnimatedWords fontSize={item.detailSize} weight={600} color={C.sub} letterSpacing="-0.015em" stagger={3} start={index * SUB + 52} accentOffset={index + 2}
            lines={[{ text: item.details }]} />
        </div>
      </GlassCard>
    </div>
  );
};

/** Escena 2 — viaje de cámara 3D por las 3 tarjetas (whip match cuts + DOF). */
export const Scene2: React.FC = () => {
  const f = useCurrentFrame();
  const t1 = clamp01((f - SUB) / 16);
  const t2 = clamp01((f - 2 * SUB) / 16);
  const p = whipEase(t1) + whipEase(t2);
  const vel = Math.max(bell(t1) * (t1 < 1 ? 1 : 0), bell(t2) * (t2 < 1 ? 1 : 0));
  const dir = t2 > 0 && t2 < 1 ? 1 : 1;
  const rot = -12 * vel * dir;
  const blur = 34 * vel;
  const ca = 4 * vel;
  const idle = Math.sin(f / 70) * 18;
  return (
    <AbsoluteFill style={{ filter: blur > 0.3 ? "url(#scene2-whip)" : undefined }}>
      {blur > 0.3 && <WhipFilter id="scene2-whip" blur={blur} ca={ca} />}
      <AbsoluteFill style={{ perspective: 1200, perspectiveOrigin: "50% 50%", transform: `rotateZ(${rot}deg)` }}>
        <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `translate3d(${-p * GAP_X - idle}px, 0, ${p * GAP_Z + vel * 260}px)` }}>
          {ITEMS.map((it, i) => (
            <ServiceCard key={it.title} item={it} index={i} p={p} />
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
