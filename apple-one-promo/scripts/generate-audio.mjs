// Genera public/audio/track.wav: beat energético estilo comercial (120 BPM) 100% procedural.
// Kick, clap/snap, hats, sub-bass, pluck arp, whooshes sincronizados a cada corte e impacto del precio.
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SR = 44100;
const FPS = 60;
const DUR = 15;
const N = SR * DUR;
const BEAT = 0.5; // 120 BPM
const f2s = (f) => f / FPS;

const L = new Float32Array(N);
const R = new Float32Array(N);
const sendL = new Float32Array(N); // reverb send
const sendR = new Float32Array(N);
const duck = new Float32Array(N).fill(1); // sidechain gain for bass / pluck

let seed = 1337;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;

function add(t0, len, fn, { pan = 0, send = 0, gain = 1 } = {}) {
  const i0 = Math.max(0, Math.floor(t0 * SR));
  const n = Math.floor(len * SR);
  const gl = gain * Math.cos(((pan + 1) * Math.PI) / 4);
  const gr = gain * Math.sin(((pan + 1) * Math.PI) / 4);
  for (let k = 0; k < n && i0 + k < N; k++) {
    const t = k / SR;
    const s = fn(t, k);
    L[i0 + k] += s * gl;
    R[i0 + k] += s * gr;
    if (send) {
      sendL[i0 + k] += s * gl * send;
      sendR[i0 + k] += s * gr * send;
    }
  }
}
function addDuckable(t0, len, fn, opts = {}) {
  // as add(), but multiplied by the sidechain curve (computed later) -> store into separate bus
  const i0 = Math.floor(t0 * SR);
  const n = Math.floor(len * SR);
  const gl = (opts.gain ?? 1) * Math.cos((((opts.pan ?? 0) + 1) * Math.PI) / 4);
  const gr = (opts.gain ?? 1) * Math.sin((((opts.pan ?? 0) + 1) * Math.PI) / 4);
  for (let k = 0; k < n && i0 + k < N; k++) {
    const s = fn(k / SR, k) * duck[i0 + k];
    L[i0 + k] += s * gl;
    R[i0 + k] += s * gr;
    if (opts.send) {
      sendL[i0 + k] += s * gl * opts.send;
      sendR[i0 + k] += s * gr * opts.send;
    }
  }
}

// ---------- timeline ----------
const whips = [0, 150, 280, 410, 540, 660].map(f2s);
const impactT = f2s(700); // golpe del precio
const breakStart = f2s(660); // breakdown/riser before impact
const kickTimes = [];
for (let t = 0; t < DUR - 0.2; t += BEAT) {
  if (t >= breakStart - 0.001 && t < impactT - 0.001) continue; // kick drops out in the riser
  kickTimes.push(t);
}
kickTimes.push(impactT);

// sidechain curve from kicks
for (const kt of kickTimes) {
  const i0 = Math.floor(kt * SR);
  for (let k = 0; k < SR * 0.28 && i0 + k < N; k++) {
    const t = k / SR;
    const g = 1 - 0.85 * Math.exp(-t / 0.07);
    duck[i0 + k] = Math.min(duck[i0 + k], g);
  }
}

// ---------- drums ----------
for (const kt of kickTimes) {
  let ph = 0;
  add(kt, 0.45, (t) => {
    const f = 46 + 110 * Math.exp(-t / 0.035);
    ph += (2 * Math.PI * f) / SR;
    const click = t < 0.004 ? rnd() * 0.5 : 0;
    return (Math.sin(ph) * Math.exp(-t / 0.2) * 1.15 + click) * 1.0;
  });
}
// clap/snap on beats 2 & 4 (every odd beat), from the start
for (let t = BEAT; t < DUR - 0.3; t += BEAT * 2) {
  if (t >= breakStart && t < impactT) continue;
  let lp = 0;
  const bursts = [0, 0.011, 0.023];
  add(t, 0.4, (tt) => {
    let e = 0;
    for (const b of bursts) if (tt >= b) e += Math.exp(-(tt - b) / 0.006) * 0.5;
    e += Math.exp(-tt / 0.09) * 0.5;
    const n = rnd();
    lp += 0.45 * (n - lp); // brighten by differencing
    return (n - lp) * e * 0.55;
  }, { send: 0.28, pan: 0.05 });
}
// hats: 8ths off-beat from 2.5s, 16ths in the final plate
for (let t = f2s(150); t < DUR - 0.2; t += BEAT / 4) {
  const step = Math.round((t - f2s(150)) / (BEAT / 4));
  const final = t >= f2s(700);
  if (!final && step % 2 === 0 && step % 4 !== 2) continue;
  if (!final && step % 4 !== 2 && step % 2 === 0) continue;
  if (!final && step % 2 === 1) continue;
  if (t >= breakStart && t < impactT) continue;
  let prev = 0;
  const accent = step % 8 === 2 ? 1 : 0.65;
  add(t, 0.09, (tt) => {
    const n = rnd();
    const hp = n - prev;
    prev = n;
    return hp * Math.exp(-tt / 0.018) * 0.22 * accent;
  }, { pan: (step % 8) % 2 ? 0.35 : -0.35 });
}
if (true) {
  // final 16th hats between the 8th hats
  for (let t = f2s(700) + BEAT / 4; t < DUR - 0.3; t += BEAT / 2) {
    let prev = 0;
    add(t, 0.06, (tt) => {
      const n = rnd();
      const hp = n - prev;
      prev = n;
      return hp * Math.exp(-tt / 0.012) * 0.12;
    }, { pan: 0.4 });
  }
}
// snare roll in the riser (accelerating)
{
  let t = breakStart + 0.05;
  let gap = 0.125;
  while (t < impactT - 0.02) {
    let lp = 0;
    const amp = 0.18 + 0.5 * ((t - breakStart) / (impactT - breakStart));
    add(t, 0.12, (tt) => {
      const n = rnd();
      lp += 0.6 * (n - lp);
      return (n - lp * 0.5) * Math.exp(-tt / 0.03) * amp * 0.7 + Math.sin(2 * Math.PI * 190 * tt) * Math.exp(-tt / 0.04) * amp * 0.4;
    }, { send: 0.15 });
    t += gap;
    gap = Math.max(0.03, gap * 0.9);
  }
}

// ---------- bass (sub) ----------
const bassSeq = [55, 55, 43.65, 49]; // A1 A1 F1 G1 per beat pair
for (let t = 0, i = 0; t < DUR - 0.3; t += BEAT, i++) {
  if (t >= breakStart && t < impactT) continue;
  const f = bassSeq[Math.floor(i / 2) % 4];
  let ph = 0;
  addDuckable(t, BEAT * 0.95, (tt) => {
    ph += (2 * Math.PI * f) / SR;
    const env = Math.min(1, tt / 0.01) * Math.exp(-tt / 0.5);
    return (Math.sin(ph) + 0.25 * Math.sin(2 * ph) + 0.08 * Math.sin(3 * ph)) * env * 0.85;
  });
}

// ---------- pluck arpeggio (Am pentatonic) ----------
const arp = [220, 261.63, 329.63, 392, 440, 392, 329.63, 261.63, 196, 246.94, 293.66, 392, 493.88, 392, 293.66, 246.94];
const arpStart = f2s(150);
for (let t = arpStart, i = 0; t < DUR - 0.3; t += BEAT / 2, i++) {
  if (t >= breakStart && t < impactT) continue;
  const f = arp[i % arp.length] * (t >= f2s(700) ? 2 : 1);
  const vel = t >= f2s(700) ? 0.75 : 0.5;
  let lp = 0;
  addDuckable(t, 0.4, (tt) => {
    const ph = 2 * Math.PI * f * tt;
    // saw-ish via 5 harmonics, darkened by decaying brightness
    let s = 0;
    for (let h = 1; h <= 5; h++) s += Math.sin(ph * h) / h * Math.exp(-tt * (6 + h * 9));
    return s * Math.min(1, tt / 0.003) * Math.exp(-tt / 0.14) * 0.22 * vel;
  }, { pan: (i % 4) < 2 ? -0.3 : 0.3, send: 0.35 });
}
// pad swell chords (very soft) per 2 bars from 2.5s
const chords = [[220, 261.63, 329.63], [174.61, 220, 261.63], [196, 246.94, 293.66], [220, 277.18, 329.63]];
for (let t = 0, i = 0; t < DUR - 0.5; t += 2, i++) {
  const ch = chords[i % 4];
  addDuckable(t, 2.2, (tt) => {
    const env = Math.min(1, tt / 0.5) * Math.exp(-Math.max(0, tt - 1.6) / 0.25);
    let s = 0;
    for (const f of ch) s += Math.sin(2 * Math.PI * f * tt) + 0.5 * Math.sin(2 * Math.PI * f * 1.003 * tt);
    return s * env * 0.085;
  }, { send: 0.5 });
}

// ---------- FX ----------
function whoosh(tEnd, len = 0.42, gain = 1) {
  let lp1 = 0, lp2 = 0;
  add(tEnd - len, len + 0.18, (t) => {
    const x = t / len; // 0..1 sweep, peak at x=1 (the cut), then tail
    const fc = 250 * Math.pow(26, Math.min(x, 1.3));
    const a = Math.min(1, fc / 9000) * 0; // placeholder
    const k = Math.min(0.95, (2 * Math.PI * fc) / SR);
    const n = rnd();
    lp1 += k * (n - lp1);
    lp2 += k * (lp1 - lp2);
    const bp = lp1 - lp2; // crude band-pass
    const env = x < 1 ? Math.pow(x, 1.6) : Math.exp(-(x - 1) * 9);
    return bp * env * 5.0 * gain + a;
  }, { send: 0.3, gain: 0.55 });
  // thud at the cut
  let ph = 0;
  add(tEnd, 0.3, (t) => {
    ph += (2 * Math.PI * (70 - 35 * Math.min(1, t / 0.25))) / SR;
    return Math.sin(ph) * Math.exp(-t / 0.09) * 0.45 * gain;
  });
}
for (const w of whips) whoosh(w < 0.2 ? 0.4 : w + 0.12, w === 0 ? 0.4 : 0.42, w === f2s(660) ? 1 : 0.9);

// riser before impact
{
  let ph = 0, lp = 0;
  const t0 = breakStart + 0.05;
  const len = impactT - t0;
  add(t0, len, (t) => {
    const x = t / len;
    ph += (2 * Math.PI * (180 * Math.pow(10, x))) / SR;
    const n = rnd();
    lp += (0.04 + 0.55 * x * x) * (n - lp);
    return (Math.sin(ph) * 0.12 + (n - lp) * 0.45) * x * x * 0.9;
  }, { send: 0.3 });
}
// IMPACT (precio ₡2.000 al mes)
{
  let ph = 0, lp = 0;
  add(impactT, 2.4, (t) => {
    ph += (2 * Math.PI * (28 + 95 * Math.exp(-t / 0.12))) / SR;
    const n = rnd();
    lp += 0.06 * (n - lp);
    const boom = Math.sin(ph) * Math.exp(-t / 0.55) * 1.0;
    const rumble = lp * Math.exp(-t / 0.45) * 2.2;
    const crack = t < 0.02 ? n * (1 - t / 0.02) * 0.8 : 0;
    return boom + rumble + crack;
  }, { send: 0.4, gain: 0.95 });
  // crash
  let prev = 0;
  add(impactT, 2.2, (t) => {
    const n = rnd();
    const hp = n - prev;
    prev = n;
    return hp * Math.exp(-t / 0.55) * 0.28;
  }, { pan: 0.15, send: 0.5 });
}
// cascade pops for the 3 cards (frames 722, 727, 732) + CTA chime (frame 775)
[[722, 880], [727, 1108.7], [732, 1318.5]].forEach(([f, hz]) => {
  add(f2s(f), 0.35, (t) => Math.sin(2 * Math.PI * hz * t) * Math.exp(-t / 0.09) * Math.min(1, t / 0.002) * 0.17, { send: 0.45, pan: hz < 900 ? -0.25 : hz < 1200 ? 0 : 0.25 });
});
[659.25, 987.77, 1318.5].forEach((hz, i) => {
  add(f2s(775) + i * 0.035, 1.2, (t) => (Math.sin(2 * Math.PI * hz * t) + 0.3 * Math.sin(4 * Math.PI * hz * t)) * Math.exp(-t / 0.35) * 0.1, { send: 0.6 });
});
// small tick at the "3 ESPACIOS" entry and price flash
add(f2s(668), 0.2, (t) => Math.sin(2 * Math.PI * 520 * t) * Math.exp(-t / 0.05) * 0.1, { send: 0.3 });


// ---------- ÉPICO: cuerdas/metales + taiko + risers ----------
const bigChords = [[110, 164.81, 220, 329.63, 440], [87.31, 130.81, 174.61, 261.63, 349.23], [130.81, 196, 261.63, 392, 523.25], [98, 146.83, 196, 293.66, 392]];
// stabs de metal en cada compás (cada 2 s) y en los cortes
for (let t = 0.0, i = 0; t < DUR - 0.5; t += 2, i++) {
  if (t >= breakStart && t < impactT) continue;
  const ch = bigChords[i % 4];
  addDuckable(t, 1.3, (tt) => {
    let s = 0;
    for (const f of ch) for (let h = 1; h <= 6; h++) s += Math.sin(2 * Math.PI * f * h * tt + h) / h * (1 + 0.004 * Math.sin(tt * 30));
    return s * Math.min(1, tt / 0.012) * Math.exp(-tt / 0.45) * 0.085;
  }, { send: 0.45, pan: 0 });
}
// stab gigante con el impacto del precio
{
  const ch = bigChords[0];
  add(impactT, 2.6, (tt) => {
    let s = 0;
    for (const f of ch) for (let h = 1; h <= 7; h++) s += Math.sin(2 * Math.PI * f * h * tt) / h;
    return s * Math.min(1, tt / 0.008) * Math.exp(-tt / 0.9) * 0.16;
  }, { send: 0.6 });
}
// taiko / toms: pulso en el beat 4 de cada compás y relleno antes de cada corte
function taiko(t0, f0 = 85, g = 1) {
  let ph = 0;
  add(t0, 0.7, (tt) => {
    ph += (2 * Math.PI * (f0 + 60 * Math.exp(-tt / 0.03))) / SR;
    const n = tt < 0.012 ? rnd() * 0.4 : 0;
    return (Math.sin(ph) * Math.exp(-tt / 0.22) + n) * 0.8 * g;
  }, { send: 0.35, pan: -0.1 });
}
for (let t = 1.5; t < DUR - 0.5; t += 2) if (!(t >= breakStart && t < impactT)) taiko(t, 78, 0.9);
for (const w of whips.slice(1)) {
  taiko(w - 0.25, 100, 0.8); taiko(w - 0.125, 90, 0.9); taiko(w, 70, 1.2);
}
// mini-risers antes de cada corte
for (const w of whips.slice(1, 5)) {
  let ph = 0, lp = 0;
  const len = 0.7;
  add(w - len, len, (tt) => {
    const x = tt / len;
    ph += (2 * Math.PI * (300 * Math.pow(6, x))) / SR;
    const n = rnd();
    lp += (0.05 + 0.5 * x) * (n - lp);
    return (Math.sin(ph) * 0.07 + (n - lp) * 0.3) * x * x;
  }, { send: 0.3 });
}

// ---------- reverb (Schroeder) ----------
function reverb(inp, delays, fb = 0.78) {
  const out = new Float32Array(N);
  for (const d of delays) {
    const buf = new Float32Array(d);
    let lpv = 0;
    for (let i = 0, p = 0; i < N; i++, p = (p + 1) % d) {
      const y = buf[p];
      lpv += 0.35 * (y - lpv);
      buf[p] = inp[i] + lpv * fb;
      out[i] += y * 0.25;
    }
  }
  // two allpass
  for (const d of [225, 556]) {
    const buf = new Float32Array(d);
    for (let i = 0, p = 0; i < N; i++, p = (p + 1) % d) {
      const y = buf[p];
      const x = out[i];
      buf[p] = x + y * 0.5;
      out[i] = y - x * 0.5;
    }
  }
  return out;
}
const rvL = reverb(sendL, [1557, 1617, 1491, 1422], 0.84);
const rvR = reverb(sendR, [1580, 1640, 1514, 1445], 0.84);
for (let i = 0; i < N; i++) {
  L[i] += rvL[i] * 0.8;
  R[i] += rvR[i] * 0.8;
}

// ---------- master ----------
let peak = 0;
for (let i = 0; i < N; i++) {
  L[i] = Math.tanh(L[i] * 1.9);
  R[i] = Math.tanh(R[i] * 1.9);
  peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
}
const norm = 0.97 / peak;
const out = Buffer.alloc(44 + N * 4);
out.write("RIFF", 0); out.writeUInt32LE(36 + N * 4, 4); out.write("WAVE", 8);
out.write("fmt ", 12); out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(2, 22);
out.writeUInt32LE(SR, 24); out.writeUInt32LE(SR * 4, 28); out.writeUInt16LE(4, 32); out.writeUInt16LE(16, 34);
out.write("data", 36); out.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  out.writeInt16LE(Math.round(L[i] * norm * 32767), 44 + i * 4);
  out.writeInt16LE(Math.round(R[i] * norm * 32767), 46 + i * 4);
}
const dir = resolve(dirname(fileURLToPath(import.meta.url)), "../public/audio");
mkdirSync(dir, { recursive: true });
writeFileSync(resolve(dir, "track.wav"), out);
console.log(`track.wav listo (${(out.length / 1e6).toFixed(1)} MB, pico ${peak.toFixed(2)} → normalizado)`);
