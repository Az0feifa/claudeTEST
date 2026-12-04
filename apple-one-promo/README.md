# Apple One Familiar — promo vertical (Remotion)

1080×1920 · 60 fps · 900 frames (15 s). Liquid Glass + kinetic typography.

```bash
npm install
npm run dev      # Remotion Studio (previsualizar)
npm run render   # out/apple-one-promo.mp4 (H.264)
npm run audio    # regenera public/audio/track.wav
```

Si Remotion no puede descargar su Chrome: `BROWSER_EXECUTABLE=/ruta/a/chrome npm run render`.

## Audio (pista actual: Velocity_X.mp3 recortada a 15 s en public/audio/track.mp3; abajo, el generador procedural anterior)
Las bibliotecas externas (Mixkit / Pixabay / Wikimedia) estaban bloqueadas por la red del entorno, así que
`scripts/generate-audio.mjs` sintetiza `public/audio/track.wav` (120 BPM: kick, claps, hats, sub-bass, arpegio,
whooshes en cada corte —frames 150/280/410/540/660—, riser e impacto en el frame 700 del precio).
Para usar una pista propia: déjala en `public/audio/` y cambia `AUDIO_FILE` en `src/Promo.tsx`.
Fade in 0–20 y fade-out 830–900 ya aplicados al `<Audio>`.

## Estructura
- `src/Promo.tsx` — composición, escenas, `CameraMotionBlur` solo en ventanas de movimiento rápido.
- `src/scenes/Scene1..4.tsx` — Hook · Cámara 3D por servicios · Seguridad · Placa final (Impact Slam + CTA).
- `src/components/` — `AnimatedWords` (Text Animator + máscara blur), `Whip` (whip pan + CA), `GlassCard`, `Icons`, `Background`.
