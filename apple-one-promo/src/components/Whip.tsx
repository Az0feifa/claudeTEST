import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { bell, clamp01, whipEase } from "../motion";

/** Blur + aberración cromática RGB con filtros CSS (los filtros SVG generaban tiles/mosaico en el render por software). */
export const whipCss = (blur: number, _ca: number) => `blur(${Math.min(5, blur * 0.15).toFixed(1)}px)`;

export const WHIP_IN = 16;
export const WHIP_OUT = 8;

/** Filtro SVG: blur direccional (eje X) + aberración cromática RGB (≈4px). */
export const WhipFilter: React.FC<{ id: string; blur: number; ca: number }> = ({ id, blur, ca }) => (
  <svg width="0" height="0" style={{ position: "absolute" }}>
    <filter id={id} x="-15%" y="-15%" width="130%" height="130%" colorInterpolationFilters="sRGB">
      <feGaussianBlur in="SourceGraphic" stdDeviation={`${blur} ${blur * 0.15}`} result="b" />
      <feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
      <feColorMatrix in="b" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
      <feColorMatrix in="b" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="bl" />
      <feOffset in="r" dx={ca} result="r2" />
      <feOffset in="bl" dx={-ca} result="b2" />
      <feBlend in="r2" in2="g" mode="screen" result="rg" />
      <feBlend in="rg" in2="b2" mode="screen" />
    </filter>
  </svg>
);

/**
 * Envuelve una escena con whip-in (rotZ -12°→0, tirón en X y zoom Z, curva
 * bezier(.85,0,.15,1), blur direccional + CA) y whip-out de 8 frames.
 * Debe ir DENTRO de un <Sequence> (usa el frame local).
 */
export const WhipScene: React.FC<{ duration: number; dir?: 1 | -1; id: string; children: React.ReactNode; skipIn?: boolean; noBlur?: boolean }> = ({
  duration, dir = 1, id, children, skipIn, noBlur,
}) => {
  const f = useCurrentFrame();
  const tin = skipIn ? 1 : clamp01(f / WHIP_IN);
  const ein = whipEase(tin);
  const inv = 1 - ein;
  const tout = clamp01((f - (duration - WHIP_OUT)) / WHIP_OUT);
  const eout = whipEase(tout);
  const peakIn = bell(tin);
  const peakOut = bell(tout * 0.999) * (tout > 0 ? 1 : 0);
  // blur solo en el whip de entrada: dos capas con filtro solapadas generaban mosaico en el render por software
  const blur = noBlur ? 0 : 34 * peakIn;
  const ca = 4 * Math.max(peakIn, tout);
  const x = dir * 1100 * inv - dir * 900 * eout;
  const rot = -12 * inv + 8 * eout;
  const scale = 1 + 0.35 * inv + 0.25 * eout;
  const opacity = tout > 0 ? 1 - clamp01((tout - 0.25) / 0.75) : clamp01(0.2 + ein * 1.2);
  const active = blur > 0.3;
  return (
    <AbsoluteFill
      style={{
        transform: `translateX(${x}px) rotateZ(${rot}deg) scale(${scale})`,
        opacity, filter: active ? whipCss(blur, ca) : undefined,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

export const SceneSeq: React.FC<{ from: number; duration: number; children: React.ReactNode; name: string }> = ({ from, duration, children, name }) => (
  <Sequence from={from} durationInFrames={duration} name={name} layout="none">
    {children}
  </Sequence>
);
