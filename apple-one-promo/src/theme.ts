export const FPS = 60;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const DURATION = 1023; // 17.05 s = 24 beats; placa final con >3 s de información completa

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
  // Cortes sincronizados al beat de Velocity_X (84.48 BPM, beat = 42.61 frames): 4B, 7B, 10B, 13B, 16B, impacto 17B, fin 24B
  s2: 170,
  s2b: 298,
  s2c: 426,
  s3: 554,
  s4: 682,
  end: 1023,
  impact: 724, // golpe del precio (global) = beat 17
};
export const OVERLAP = 8; // frames de solape para el whip de salida
