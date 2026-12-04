import { Easing, interpolate, spring } from "remotion";

export const whipEase = Easing.bezier(0.85, 0, 0.15, 1);
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

export const SPR_TEXT = { damping: 12, stiffness: 190, mass: 0.75 };
export const SPR_ICON = { damping: 9, stiffness: 220, mass: 1 };
export const SPR_CARD = { damping: 11, stiffness: 170, mass: 0.8 };

type Cfg = { damping: number; stiffness: number; mass: number };
export const sp = (frame: number, fps: number, config: Cfg = SPR_TEXT, delay = 0) =>
  spring({ frame: frame - delay, fps, config });

/** Campana 0→1→0 (pico de velocidad de un whip). */
export const bell = (t: number) => Math.sin(Math.PI * clamp01(t));

/** Progreso eased de un whip que empieza en `start` y dura `dur` frames. */
export const whipT = (frame: number, start: number, dur: number) =>
  clamp01((frame - start) / dur);

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const mapClamp = (v: number, i: number[], o: number[]) =>
  interpolate(v, i, o, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
