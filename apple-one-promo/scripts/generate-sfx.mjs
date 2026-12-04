// Genera public/audio/sfx.wav: whooshes en cada corte, risers, impacto del precio, pops de tarjetas y chime del CTA.
// Se superpone a la música (track.mp3). Tiempos = frames de src/theme.ts @60fps.
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SR = 44100, FPS = 60, DUR = 1023 / FPS, N = Math.ceil(SR * DUR);
const f2s = (f) => f / FPS;
const L = new Float32Array(N), R = new Float32Array(N), sL = new Float32Array(N), sR = new Float32Array(N);
let seed = 4242;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;

function add(t0, len, fn, { pan = 0, send = 0, gain = 1 } = {}) {
  const i0 = Math.max(0, Math.floor(t0 * SR)), n = Math.floor(len * SR);
  const gl = gain * Math.cos(((pan + 1) * Math.PI) / 4), gr = gain * Math.sin(((pan + 1) * Math.PI) / 4);
  for (let k = 0; k < n && i0 + k < N; k++) {
    const s = fn(k / SR);
    L[i0 + k] += s * gl; R[i0 + k] += s * gr;
    if (send) { sL[i0 + k] += s * gl * send; sR[i0 + k] += s * gr * send; }
  }
}

const cuts = [170, 298, 426, 554, 682].map(f2s);
const impactT = f2s(724);

function whoosh(tCut, len = 0.5, gain = 1) {
  let lp1 = 0, lp2 = 0;
  add(tCut - len + 0.1, len + 0.25, (t) => {
    const x = t / len;
    const fc = 220 * Math.pow(30, Math.min(x, 1.25));
    const k = Math.min(0.95, (2 * Math.PI * fc) / SR);
    const n = rnd();
    lp1 += k * (n - lp1); lp2 += k * (lp1 - lp2);
    const env = x < 1 ? Math.pow(x, 1.5) : Math.exp(-(x - 1) * 8);
    return (lp1 - lp2) * env * 6 * gain;
  }, { send: 0.3, gain: 0.6, pan: 0 });
  let ph = 0; // thud en el corte
  add(tCut, 0.35, (t) => {
    ph += (2 * Math.PI * (75 - 40 * Math.min(1, t / 0.25))) / SR;
    return Math.sin(ph) * Math.exp(-t / 0.1) * 0.8 * gain;
  });
}
for (const c of cuts.slice(0, 4)) whoosh(c);

// riser + whoosh largo hacia el cambio a la placa final y el impacto
{
  const t0 = cuts[4] - 0.55, len = impactT - t0;
  let ph = 0, lp = 0;
  add(t0, len, (t) => {
    const x = t / len;
    ph += (2 * Math.PI * (200 * Math.pow(9, x))) / SR;
    const n = rnd(); lp += (0.04 + 0.5 * x * x) * (n - lp);
    return (Math.sin(ph) * 0.1 + (n - lp) * 0.45) * x * x;
  }, { send: 0.3, gain: 0.9 });
}
whoosh(cuts[4], 0.5, 1.1);

// IMPACTO del precio ₡2.000 al mes
{
  let ph = 0, lp = 0, prev = 0;
  add(impactT, 2.4, (t) => {
    ph += (2 * Math.PI * (30 + 95 * Math.exp(-t / 0.12))) / SR;
    const n = rnd(); lp += 0.06 * (n - lp);
    return Math.sin(ph) * Math.exp(-t / 0.55) + lp * Math.exp(-t / 0.45) * 2.4 + (t < 0.02 ? n * (1 - t / 0.02) * 0.9 : 0);
  }, { send: 0.4, gain: 1.0 });
  add(impactT, 2.2, (t) => { const n = rnd(); const hp = n - prev; prev = n; return hp * Math.exp(-t / 0.55) * 0.32; }, { pan: 0.1, send: 0.5 });
}
// pops de las 3 tarjetas (frames 767/772/777) y chime del CTA (frame 809)
[[767, 880], [772, 1108.7], [777, 1318.5]].forEach(([f, hz], i) =>
  add(f2s(f), 0.35, (t) => Math.sin(2 * Math.PI * hz * t) * Math.exp(-t / 0.09) * Math.min(1, t / 0.002) * 0.3, { send: 0.45, pan: (i - 1) * 0.3 }));
[659.25, 987.77, 1318.5].forEach((hz, i) =>
  add(f2s(809) + i * 0.035, 1.2, (t) => (Math.sin(2 * Math.PI * hz * t) + 0.3 * Math.sin(4 * Math.PI * hz * t)) * Math.exp(-t / 0.35) * 0.16, { send: 0.6 }));

function reverb(inp, delays, fb = 0.82) {
  const out = new Float32Array(N);
  for (const d of delays) {
    const buf = new Float32Array(d); let lpv = 0;
    for (let i = 0, p = 0; i < N; i++, p = (p + 1) % d) { const y = buf[p]; lpv += 0.35 * (y - lpv); buf[p] = inp[i] + lpv * fb; out[i] += y * 0.25; }
  }
  for (const d of [225, 556]) {
    const buf = new Float32Array(d);
    for (let i = 0, p = 0; i < N; i++, p = (p + 1) % d) { const y = buf[p], x = out[i]; buf[p] = x + y * 0.5; out[i] = y - x * 0.5; }
  }
  return out;
}
const rL = reverb(sL, [1557, 1617, 1491, 1422]), rR = reverb(sR, [1580, 1640, 1514, 1445]);
let peak = 0;
for (let i = 0; i < N; i++) {
  L[i] = Math.tanh((L[i] + rL[i] * 0.7) * 1.3); R[i] = Math.tanh((R[i] + rR[i] * 0.7) * 1.3);
  peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
}
const norm = 0.95 / peak;
const out = Buffer.alloc(44 + N * 4);
out.write("RIFF", 0); out.writeUInt32LE(36 + N * 4, 4); out.write("WAVE", 8); out.write("fmt ", 12);
out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(2, 22); out.writeUInt32LE(SR, 24);
out.writeUInt32LE(SR * 4, 28); out.writeUInt16LE(4, 32); out.writeUInt16LE(16, 34); out.write("data", 36); out.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { out.writeInt16LE(Math.round(L[i] * norm * 32767), 44 + i * 4); out.writeInt16LE(Math.round(R[i] * norm * 32767), 46 + i * 4); }
const dir = resolve(dirname(fileURLToPath(import.meta.url)), "../public/audio");
mkdirSync(dir, { recursive: true });
writeFileSync(resolve(dir, "sfx.wav"), out);
console.log("sfx.wav listo", (out.length / 1e6).toFixed(1), "MB");
