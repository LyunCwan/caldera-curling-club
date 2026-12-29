// All sound is synthesized with WebAudio: stone rumble, granite clack, broom hiss, rim crowd.
let ctx = null, rumble = null, hiss = null;
export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
}
function noiseBuffer() {
  const b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}
function loopNoise(freq, type, gain) {
  const src = ctx.createBufferSource(); src.buffer = noiseBuffer(); src.loop = true;
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq;
  const g = ctx.createGain(); g.gain.value = 0;
  src.connect(f).connect(g).connect(ctx.destination); src.start();
  return { g, target: gain };
}
export function setSlideAudio(speed, sweeping) {
  if (!ctx) return;
  if (!rumble) { rumble = loopNoise(160, 'lowpass', 0.16); hiss = loopNoise(2600, 'bandpass', 0.10); }
  const t = ctx.currentTime;
  rumble.g.gain.setTargetAtTime(Math.min(0.16, speed / 2400), t, 0.08);
  hiss.g.gain.setTargetAtTime(sweeping && speed > 20 ? 0.10 : 0, t, 0.05);
}
export function playClack(force) {
  if (!ctx) return;
  const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'triangle'; o.frequency.setValueAtTime(1900 + Math.min(force, 300) * 3, t);
  o.frequency.exponentialRampToValueAtTime(700, t + 0.09);
  g.gain.setValueAtTime(Math.min(0.5, 0.12 + force / 500), t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.18);
}
export function playThrow() { tone(220, 90, 0.25, 'sine', 0.18); }
export function playScore(big) {
  [523, 659, 784, ...(big ? [1046] : [])].forEach((f, i) =>
    setTimeout(() => tone(f, f, 0.35, 'triangle', 0.16), i * 110));
}
export function playWhistle() { tone(2100, 2400, 0.18, 'sine', 0.07); }
function tone(from, to, dur, type, vol) {
  if (!ctx) return;
  const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(to, 1), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
}
