import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, HEIGHT, WIDTH, T } from "../theme";
import { mapClamp } from "../motion";

/** Ribbon holográfico: onda fluida con relleno translúcido y borde especular. */
const Ribbon: React.FC<{
  y: number; amp: number; speed: number; phase: number; id: string;
  stops: [string, string, string]; opacity: number;
}> = ({ y, amp, speed, phase, id, stops, opacity }) => {
  const f = useCurrentFrame();
  const a = f * speed + phase;
  const y0 = y + Math.sin(a) * amp;
  const y1 = y - Math.cos(a * 1.3 + 1) * amp * 1.2;
  const y2 = y + Math.sin(a * 0.8 + 2) * amp;
  const y3 = y - Math.cos(a * 1.1) * amp * 0.9;
  const d = `M -150 ${y0} C 250 ${y1}, 750 ${y2}, 1230 ${y3} L 1230 ${HEIGHT + 200} L -150 ${HEIGHT + 200} Z`;
  const edge = `M -150 ${y0} C 250 ${y1}, 750 ${y2}, 1230 ${y3}`;
  return (
    <>
      <defs>
        <linearGradient id={`${id}-f`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={stops[0]} stopOpacity={0.9} />
          <stop offset="50%" stopColor={stops[1]} stopOpacity={0.55} />
          <stop offset="100%" stopColor={stops[2]} stopOpacity={0.0} />
        </linearGradient>
        <linearGradient id={`${id}-s`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fff" stopOpacity={0} />
          <stop offset="35%" stopColor="#fff" stopOpacity={0.95} />
          <stop offset="65%" stopColor={stops[1]} stopOpacity={0.9} />
          <stop offset="100%" stopColor="#fff" stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={d} fill={`url(#${id}-f)`} opacity={opacity} />
      <path d={edge} fill="none" stroke={`url(#${id}-s)`} strokeWidth={5} opacity={opacity} />
    </>
  );
};

export const Background: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 60;
  const blob = (cx: number, cy: number, rx: number, ry: number, ph: number) =>
    [50 + cx + Math.sin(t * rx + ph) * 28, 50 + cy + Math.cos(t * ry + ph * 1.3) * 22] as const;
  const [p1x, p1y] = blob(-30, -34, 0.7, 0.5, 0);
  const [p2x, p2y] = blob(38, -26, 0.5, 0.8, 2);
  const [p3x, p3y] = blob(-36, 30, 0.6, 0.4, 4);
  const [p4x, p4y] = blob(34, 36, 0.8, 0.6, 1);
  const [p5x, p5y] = blob(0, 4, 0.4, 0.5, 3);
  // aclarado de la escena de seguridad (plano de alto contraste)
  const calm = mapClamp(f, [T.s3 - 6, T.s3 + 14, T.s4 - 10, T.s4 + 6], [0, 0.5, 0.5, 0]);
  // destello prismático que barre el fondo
  const sweep = ((f * 3.2) % 2600) - 800;
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <AbsoluteFill
        style={{
          background: [
            `radial-gradient(ellipse 65% 42% at ${p1x}% ${p1y}%, ${C.pink} 0%, rgba(255,209,220,0) 70%)`,
            `radial-gradient(ellipse 60% 40% at ${p2x}% ${p2y}%, ${C.sky} 0%, rgba(194,233,251,0) 70%)`,
            `radial-gradient(ellipse 62% 40% at ${p3x}% ${p3y}%, ${C.lav} 0%, rgba(224,195,252,0) 70%)`,
            `radial-gradient(ellipse 60% 38% at ${p4x}% ${p4y}%, ${C.sky} 0%, rgba(194,233,251,0) 72%)`,
            `radial-gradient(ellipse 50% 35% at ${p5x}% ${p5y}%, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0) 70%)`,
          ].join(","),
        }}
      />
      <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{ position: "absolute", inset: 0 }}>
        <Ribbon id="r1" y={430} amp={70} speed={0.011} phase={0} stops={[C.pink, C.lav, C.sky]} opacity={0.5} />
        <Ribbon id="r2" y={1180} amp={90} speed={0.0085} phase={2} stops={[C.sky, C.lav, C.pink]} opacity={0.55} />
        <Ribbon id="r3" y={1560} amp={80} speed={0.0125} phase={4} stops={[C.lav, C.pink, C.sky]} opacity={0.7} />
      </svg>
      <AbsoluteFill
        style={{
          background: `linear-gradient(105deg, rgba(255,255,255,0) ${sweep - 220}px, rgba(255,255,255,0.45) ${sweep}px, rgba(255,255,255,0) ${sweep + 220}px)`,
          mixBlendMode: "soft-light",
        }}
      />
      <AbsoluteFill style={{ backgroundColor: `rgba(255,255,255,${calm})` }} />
    </AbsoluteFill>
  );
};
