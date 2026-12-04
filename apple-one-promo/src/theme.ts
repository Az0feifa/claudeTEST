export const FPS = 60;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION = 990; // 16.5 s: placa final con ≥3 s de información completa en pantalla

export const C = {
  ink: "#1D1D1F",
  sub: "#3A3A3C",
  bg: "#F5F7FA",
  pink: "#FFD1DC",
  sky: "#C2E9FB",
  lav: "#E0C3FC",
  coral: "#FA2D48",
  blue: "#007AFF",
  purple: "#AF52DE",
  arcade: "#00A8FF",
  tv: "#9B51E0",
};
export const ACCENTS = [C.coral, C.blue, C.purple];
export const FONT = 'Inter, "SF Pro Display", -apple-system, "Helvetica Neue", sans-serif';

// Timeline (frames @60fps)
export const T = {
  s1: 0,
  s2: 150,
  s2b: 280,
  s2c: 410,
  s3: 540,
  s4: 660,
  end: 990,
  impact: 700, // golpe del precio (global)
};
export const OVERLAP = 8; // frames de solape para el whip de salida
