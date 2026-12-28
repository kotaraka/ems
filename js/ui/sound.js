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
