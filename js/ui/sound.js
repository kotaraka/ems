// Sounds that are not speech. One audio context, because phones only open one from a tap.
let audio;
const ready = () => {
  audio ??= new (window.AudioContext || window.webkitAudioContext)();
  if (audio.state === 'suspended') audio.resume();
  return audio;
};
export function thump(freq = 95, dur = 0.09, gain = 0.5) {
  try {
    ready();
    const t = audio.currentTime;
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(freq * 1.5, t);
    o.frequency.exponentialRampToValueAtTime(freq, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(audio.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  } catch { /* no sound here: the picture shows it too */ }
}

// The charging tone of the AED (tools/charging.py). Resolves when it ends.
let file = null;
let playing = null;
export function loadCharge() {
  try { ready(); } catch { /* no sound here */ } // still inside the tap
  file ??= fetch('sounds/charging.mp3').then((r) => { if (!r.ok) throw new Error('charging'); return r.arrayBuffer(); }).catch(() => { file = null; return null; });
}
export async function charge(still) {
  try {
    ready();
    loadCharge();
    const data = await file;
    if (!data) return;
    const buffer = await audio.decodeAudioData(data.slice(0));
    if (!still()) return;
    await new Promise((done) => {
      const s = audio.createBufferSource();
      s.buffer = buffer;
      s.connect(audio.destination);
      s.onended = done;
      playing = s;
      s.start();
      setTimeout(done, buffer.duration * 1000 + 300);
    });
  } catch { /* no sound */ }
}
export function stopCharge() { try { playing?.stop(); } catch { /* over */ } playing = null; }

// The bag of a BVM (tools/bag.py): air rushes out for as long as you squeeze,
// and the bag fills again when you let go.
const bag = {};
let air = null;
export function loadBag() {
  for (const n of ['in', 'out']) {
    bag[n] ??= fetch(`sounds/bag-${n}.mp3`).then((r) => { if (!r.ok) throw new Error(n); return r.arrayBuffer(); })
      .then((d) => ready().decodeAudioData(d)).then((b) => { bag[n] = b; }).catch(() => { delete bag[n]; });
  }
}
function play(buffer, loop) {
  const s = audio.createBufferSource();
  const g = audio.createGain();
  s.buffer = buffer;
  s.loop = loop;
  s.connect(g).connect(audio.destination);
  s.start();
  return { s, g: g.gain, t: audio.currentTime };
}
export function bagIn() {
  try {
    ready();
    if (air || !(bag.in instanceof AudioBuffer)) return;
    air = play(bag.in, true);
    air.g.setValueAtTime(0.0001, air.t);
    air.g.linearRampToValueAtTime(1, air.t + 0.12);
    air.g.linearRampToValueAtTime(0.7, air.t + 1);
    air.g.linearRampToValueAtTime(0.3, air.t + 1.6); // hardly any air left
  } catch { air = null; }
}
export function bagOut(refill = true) {
  try {
    if (!air) return;
    air.g.cancelScheduledValues(audio.currentTime);
    air.g.setTargetAtTime(0, audio.currentTime, 0.03);
    air.s.stop(audio.currentTime + 0.2);
    air = null;
    if (refill && bag.out instanceof AudioBuffer) play(bag.out, false);
  } catch { air = null; }
}

// The thud of the shock (tools/thud.py).
let shock = null;
export function loadThud() {
  shock ??= fetch('sounds/shock.mp3').then((r) => { if (!r.ok) throw new Error('shock'); return r.arrayBuffer(); }).catch(() => { shock = null; return null; });
}
export async function thud() {
  try {
    ready(); // still inside the tap
    loadThud();
    const data = await shock;
    if (data) play(await audio.decodeAudioData(data.slice(0)), false);
  } catch { /* no sound */ }
}
