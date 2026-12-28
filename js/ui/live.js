// Shared pieces for things you do in real time: a frame loop, a thump, a
// press-and-hold button.
import { useEffect, useRef } from '../../vendor/preact-htm.js';
import { html } from './common.js';

let audio;
export function thump(freq = 95, dur = 0.09, gain = 0.5) {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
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

// Calls tick(seconds) on every frame while mounted.
export function useFrames(tick) {
  const fn = useRef(tick);
  fn.current = tick;
  useEffect(() => {
    let id; let t = performance.now();
    const loop = (n) => { fn.current(Math.max(0, Math.min(0.1, (n - t) / 1000))); t = n; id = requestAnimationFrame(loop); };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, []);
}

export const now = () => performance.now() / 1000;

// Press and hold with a finger, the mouse, or a key.
export function Hold({ label, hint, code = 'Space', onDown, onUp, big = false, tone = '' }) {
  const down = useRef(false);
  const fn = useRef({});
  fn.current = { onDown, onUp };
  const el = useRef(null);
  const press = () => { if (!down.current) { down.current = true; el.current?.classList.add('held'); fn.current.onDown(now()); } };
  const lift = () => { if (down.current) { down.current = false; el.current?.classList.remove('held'); fn.current.onUp(now()); } };
  useEffect(() => {
    const kd = (e) => { if (e.code === code && !/^(INPUT|SELECT)$/.test(e.target.tagName)) { e.preventDefault(); if (!e.repeat) press(); } };
    const ku = (e) => { if (e.code === code) { e.preventDefault(); lift(); } };
    addEventListener('keydown', kd);
    addEventListener('keyup', ku);
    addEventListener('blur', lift);
    return () => { removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('blur', lift); };
  }, [code]);
  return html`<button type="button" ref=${el} class=${`hold ${big ? 'big' : ''} ${tone}`}
    onPointerDown=${(e) => { if (e.button) return; e.preventDefault(); try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* fine */ } press(); }}
    onPointerUp=${lift} onPointerCancel=${lift} onContextMenu=${(e) => e.preventDefault()} onClick=${(e) => e.preventDefault()}>
    <strong>${label}</strong>${hint && html`<span>${hint}</span>`}</button>`;
}

// The chest seen from the feet, with a dip at the sternum. --k moves it: 0 flat, 1 a full breath, below 0 compressed.
export const ChestWall = ({ refTo, label }) => html`<div class="feel chestbox" ref=${refTo}>
  <svg viewBox="0 0 300 150" role="img" aria-label=${label}><path class="floor" d="M10 128H290" />
    <g class="chestwall"><path d="M10 128C16 84 50 60 100 59C126 58.500 134 65 150 65C166 65 174 58.500 200 59C250 60 284 84 290 128" /></g></svg></div>`;
