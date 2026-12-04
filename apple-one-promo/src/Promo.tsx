import React from "react";
import { AbsoluteFill, Audio, delayRender, continueRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import { CameraMotionBlur } from "@remotion/motion-blur";
import { Background } from "./components/Background";
import { SceneSeq, WhipScene } from "./components/Whip";
import { Scene1 } from "./scenes/Scene1";
import { Scene2 } from "./scenes/Scene2";
import { Scene3 } from "./scenes/Scene3";
import { Scene4 } from "./scenes/Scene4";
import { DURATION, OVERLAP, T } from "./theme";

// Ventanas (frames globales) con movimiento rápido → CameraMotionBlur solo ahí (ahorra render).
export const USE_MOTION_BLUR = process.env.REMOTION_MOTION_BLUR === "1";
const FAST: [number, number][] = [
  [T.s1 + 78, T.s1 + 96], // zoom-through de "¿QUÉ ES APPLE ONE?"
  [T.s2, T.s2 + 17],
  [T.s2b, T.s2b + 17],
  [T.s2c, T.s2c + 17],
  [T.s3, T.s3 + 17],
  [T.s4, T.s4 + 17],
  [T.impact - 1, T.impact + 16], // Impact Slam del precio
];

const Content: React.FC = () => (
  <AbsoluteFill>
    <Background />
    <SceneSeq name="1 · Hook" from={T.s1} duration={T.s2 - T.s1 + OVERLAP}>
      <WhipScene id="w1" duration={T.s2 - T.s1 + OVERLAP} dir={1} skipIn><Scene1 /></WhipScene>
    </SceneSeq>
    <SceneSeq name="2 · Servicios (cámara 3D)" from={T.s2} duration={T.s3 - T.s2 + OVERLAP}>
      <WhipScene id="w2" duration={T.s3 - T.s2 + OVERLAP} dir={1}><Scene2 /></WhipScene>
    </SceneSeq>
    <SceneSeq name="3 · Seguridad" from={T.s3} duration={T.s4 - T.s3 + OVERLAP}>
      <WhipScene id="w3" duration={T.s4 - T.s3 + OVERLAP} dir={-1}><Scene3 /></WhipScene>
    </SceneSeq>
    <SceneSeq name="4 · Placa final" from={T.s4} duration={T.end - T.s4}>
      <WhipScene id="w4" duration={9999} dir={1} noBlur><Scene4 /></WhipScene>
    </SceneSeq>
  </AbsoluteFill>
);

const MotionBlurGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = Math.floor(useCurrentFrame());
  const fast = USE_MOTION_BLUR && FAST.some(([a, b]) => f >= a && f <= b);
  return fast ? (
    <CameraMotionBlur shutterAngle={220} samples={5}>{children}</CameraMotionBlur>
  ) : (
    <>{children}</>
  );
};

export const AUDIO_FILE = "audio/track.mp3";

export const Promo: React.FC = () => {
  const [handle] = React.useState(() => delayRender("fonts"));
  React.useEffect(() => {
    Promise.all(
      [500, 600, 800, 900].map((w) => document.fonts.load(`${w} 64px Inter`, "₡2.000 ¿QUÉ ES? ñáéíóú")),
    ).finally(() => continueRender(handle));
  }, [handle]);
  return (
    <AbsoluteFill style={{ backgroundColor: "#F5F7FA" }}>
      <Audio
        src={staticFile(AUDIO_FILE)}
        volume={(f) => interpolate(f, [0, 20, DURATION - 70, DURATION], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
      />
      <Audio src={staticFile("audio/sfx.wav")} volume={0.85} />
      <MotionBlurGate>
        <Content />
      </MotionBlurGate>
    </AbsoluteFill>
  );
};
