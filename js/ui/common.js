import { SPOKEN, wordsOf, linesOf, readingOf } from '../clips.js';
import { charge, loadCharge, stopCharge } from './sound.js';
import { html, useState, useEffect, useRef } from '../../vendor/preact-htm.js';
import { settings } from '../store.js';

export { html };
const P = {
  look: '<path d="M2 12s3.600-6.500 10-6.500S22 12 22 12s-3.600 6.500-10 6.500S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  feel: '<path d="M8 13V5.500a1.500 1.500 0 0 1 3 0V11m0-6.500a1.500 1.500 0 0 1 3 0V11m0-4.500a1.500 1.500 0 0 1 3 0V13m0-3a1.500 1.500 0 0 1 3 0v5a7 7 0 0 1-7 7h-1a7 7 0 0 1-5.600-2.800L3.300 14a1.600 1.600 0 0 1 2.500-2L8 14.500"/>',
  listen: '<path d="M5 3v6a4.500 4.500 0 0 0 9 0V3M5 3H3.500M14 3h1.500M9.500 13.500V16a5 5 0 0 0 10 0v-2"/><circle cx="19.500" cy="11.500" r="2.200"/>',
  say: '<path d="M4 5h16v11H11l-5 4v-4H4Z"/><path d="M8 9h8M8 12h5"/>',
  treat: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z"/>',
  move: '<path d="M4 12h15M13 6l6 6-6 6"/>',
  partner: '<circle cx="8" cy="7" r="3"/><circle cx="17" cy="8" r="2.500"/><path d="M2.500 20c0-4 2.500-7 5.500-7s5.500 3 5.500 7M15 13.500c3.500-.6 6.500 2 6.500 6"/>',
  radio: '<rect x="6" y="8" width="11" height="14" rx="2"/><path d="M8 8V2M9.500 12h4M9.500 15h4M9.500 18h4"/>',
  kit: '<path d="M3 8h18v12H3ZM8 8V5h8v3M12 11v6M9 14h6"/>',
  talk: '<path d="M4 5h16v11H11l-5 4v-4H4Z"/>',
  examiner: '<path d="M6 4h12v17H6ZM9.500 2.500h5v3h-5ZM9 10h6M9 13.500h6M9 17h4"/>',
  aed: '<path d="M13.500 2.500 5.500 13.500H11L9.500 21.500 18.500 10H13Z"/>',
  check: '<path d="M4 12.500 9.500 18 20 6.500"/>',
  close: '<path d="M5 5l14 14M19 5 5 19"/>',
  back: '<path d="M20 12H5M11 6l-6 6 6 6"/>',
  sound: '<path d="M4 9v6h4l6 5V4L8 9ZM17.500 8.500a5 5 0 0 1 0 7M20 6a9 9 0 0 1 0 12"/>',
  me: '<circle cx="8" cy="7.500" r="3.700"/><path d="M1.500 20v-1a6.500 5.500 0 0 1 13 0v1ZM17.500 8.500a5 5 0 0 1 0 7M20 6a9 9 0 0 1 0 12"/>',
  meMute: '<circle cx="8" cy="7.500" r="3.700"/><path d="M1.500 20v-1a6.500 5.500 0 0 1 13 0v1ZM18 9.500l5 5M23 9.500l-5 5"/>',
  mute: '<path d="M4 9v6h4l6 5V4L8 9ZM18 9.500l5 5M23 9.500l-5 5"/>',
  sheet: '<path d="M6 3h12v18H6ZM9 8h6M9 12h6M9 16h4"/>',
  turn: '<path d="M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5"/>',
  zoomout: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500 21 21M7.500 10.500h6"/>',
};
export const Icon = ({ name, size = 24 }) => html`<svg class="icon" width=${size} height=${size} viewBox="0 0 24 24"
  fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"
  dangerouslySetInnerHTML=${{ __html: P[name] ?? '' }}></svg>`;

export const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

// Words the voice of the device tends to get wrong, spelled the way they sound.
const SAY = { apneic: 'app nick' };
export const spoken = (text) => Object.entries(SAY).reduce((t, [w, s]) => t.replace(new RegExp(`\\b${w}\\b`, 'gi'), s), text.replace(/[\u201c\u201d]/g, ''));

let turn = 0; // goes up whenever the voice is cut off
// When the voice will be done at the latest; 0 as soon as it is. Some devices never report the end.
let latest = 0;
export const talking = () => performance.now() < latest;
let saying = null; // kept, or Chrome may drop it before it ends
// What the EMT says, recorded. Loaded with the run, so it can start right at the tap.
const words = {};
export function loadWords(st, sc) {
  if (!SPOKEN.includes(st.META.id)) return;
  const names = wordsOf(st);
  for (const [text] of linesOf(st, sc)) {
    if (words[text]) continue;
    const name = names[text];
    words[text] = `audio/${name}.mp3`;
    fetch(words[text]).then((r) => { if (!r.ok) throw new Error(name); return r.blob(); }).then((b) => { words[text] = URL.createObjectURL(b); }).catch(() => {});
  }
}
// Phones let the device voice speak later only if it has spoken at a tap before.
let primed = false;
function prime() {
  if (primed || !('speechSynthesis' in window)) return;
  primed = true;
  const u = new SpeechSynthesisUtterance(' ');
  u.volume = 0;
  speechSynthesis.speak(u);
}
// The trainee can be muted alone. Saved settings from before have no such entry.
export const traineeOn = () => settings().voice && settings().trainee !== false;
export function skipWords() { const p = player; if (p) { p.pause(); p.onended?.(); } } // the answer still comes
const recorded = (text) => (words[text] ? [words[text]] : readingOf(text ?? '').map((n) => `audio/${n}.mp3`));
export function sayWords(text) {
  if (!traineeOn() || !recorded(text).length) return;
  playClips(recorded(text), () => {}, () => {});
}
// first: the EMT's own words, before the answer.
export async function speak(text, { force = false, patient = false, wait = 0, first = '' } = {}) {
  if (!settings().voice && !force) return;
  hush();
  const mine = turn;
  const still = () => mine === turn;
  latest = performance.now() + 3000 + (text.length + (traineeOn() ? first?.length ?? 0 : 0)) * 85;
  const done = () => { if (still()) latest = 0; };
  const mineToSay = traineeOn() ? recorded(first) : [];
  if (mineToSay.length) {
    prime();
    await new Promise((done) => { clip(mineToSay, done, done); });
    if (still()) await new Promise((done) => { setTimeout(done, 250); });
    if (!still()) return;
  }
  if (!text || !('speechSynthesis' in window)) { done(); return; }
  if (wait) await new Promise((done) => { setTimeout(done, wait); });
  if (!still()) return;
  // The AED says "Charging.", charges, and goes on.
  const cut = text.indexOf('Charging.') + 9;
  if (cut < 9) { say(text, patient, done); return; }
  loadCharge();
  await new Promise((done) => { say(text.slice(0, cut), patient, done); });
  if (still()) await charge(still);
  if (still()) say(text.slice(cut).trim(), patient, done);
}
function say(text, patient, done) {
  const u = new SpeechSynthesisUtterance(spoken(text));
  u.lang = 'en-US';
  if (patient) u.pitch = 1.35;
  u.onend = done;
  u.onerror = done;
  saying = u;
  speechSynthesis.speak(saying);
}
let player = null;
export const hush = () => {
  turn += 1;
  latest = 0;
  stopCharge();
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  if (player) { player.onended = null; player.onerror = null; player.pause(); player = null; }
};
// Plays recorded clips one after the other. The caller loads them beforehand,
// because phones only allow sound that starts right at the tap.
export function playClips(urls, done, failed) {
  hush();
  clip(urls, done, failed);
}
function clip(urls, done, failed) {
  const a = new Audio();
  player = a;
  let i = 0;
  const bad = () => { if (player === a) { player = null; failed(); } };
  const next = () => {
    if (i === urls.length) { player = null; done(); return; }
    a.src = urls[i]; i += 1;
    a.play().catch(bad);
  };
  a.onended = next;
  a.onerror = bad;
  next();
}

export function useWide(px = 1000) {
  const q = `(min-width: ${px}px)`;
  const [wide, set] = useState(() => matchMedia(q).matches);
  useEffect(() => {
    const m = matchMedia(q);
    const on = () => set(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, [q]);
  return wide;
}
export function Modal({ title, close, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    return () => d.close();
  }, []);
  return html`<dialog ref=${ref} class="modal" onCancel=${(e) => { e.preventDefault(); close?.(); }}>
    <header><h2>${title}</h2>${close && html`<button class="barbtn" onClick=${close} aria-label="Close"><${Icon} name="close" /></button>`}</header>
    <div class="modal-body">${children}</div></dialog>`;
}
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
