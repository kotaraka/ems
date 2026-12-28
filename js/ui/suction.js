// Suction, one hand movement at a time: put it together, prove that it pulls,
// go in with the control hole open, cover the hole and come out in circles.
import { useRef, useState } from '../../vendor/preact-htm.js';
import { html, calm } from './common.js';
import { Hold, useFrames, thump, now } from './live.js';
import { VACUUM } from '../grade.js';

const f = (v) => v.toFixed(1);

// ---- the parts ----
function Assemble({ mode, onDone }) {
  const [a, setA] = useState(false); // tubing on the canister
  const [b, setB] = useState(false); // catheter on the tubing
  const x1 = a ? 110 : 136;
  const x2 = b ? 0 : 26;
  const tube = `M${x1} 45C178 45 148 134 214 126`;
  const gap = (x, y, on, set, name) => !on && html`<g class=${`gap ${mode === 'learn' ? 'hot' : ''}`} role="button" tabindex="0" aria-label=${`Connect the ${name}`}
    onClick=${() => { set(true); thump(200, 0.05, 0.25); }} onKeyDown=${(e) => { if (e.key === 'Enter') { set(true); } }}><circle cx=${x} cy=${y} r="21" class="reach" /><circle cx=${x} cy=${y} r="14" /></g>`;
  return html`<p>${a && b ? 'The canister, the tubing and the rigid catheter are connected.' : 'Tap each loose connection to push it together.'}</p>
    <svg class="kitart" viewBox="0 0 372 190" role="img" aria-label="A suction unit with canister, tubing and a rigid catheter">
      <rect class="box" x="12" y="98" width="110" height="76" rx="8" /><rect class="box" x="32" y="32" width="58" height="68" rx="9" /><rect class="lid" x="26" y="22" width="70" height="15" rx="5" />
      <path class="port" d="M96 45h14" /><circle class="box" cx="48" cy="136" r="17" /><path class="thin" d="M48 136l-9 9" /><rect class="box" x="82" y="126" width="24" height="20" rx="4" />
      <path class="t1" d=${tube} /><path class="t2" d=${tube} />
      <g style=${`transform:translateX(${x2}px)`} class="slidein"><path class="c1" d="M262 112Q318 96 330 44" /><path class="c2" d="M214 126L264 111" /><circle class="hole" cx="240" cy="118" r="6.5" /></g>
      <text x="61" y="70" text-anchor="middle">Canister</text><text x="182" y="76">Tubing</text>
      <text x=${318 + x2 / 2} y="28" text-anchor="middle">Rigid tip</text><path class="lead" d=${`M${240 + x2} 126V150`} /><text x=${240 + x2} y="164" text-anchor="middle">Control hole</text>
      ${gap(123, 45, a, setA, 'tubing to the canister')}${gap(226, 123, b, setB, 'catheter to the tubing')}</svg>
    <div class="row"><button class="btn primary" onClick=${() => onDone({ joined: a + b })}>It is ready</button></div>`;
}

// ---- block the tubing, watch the gauge ----
const TOP = 500;
const at = (v, r) => { const d = ((-120 + (240 * v) / TOP) * Math.PI) / 180; return [130 + Math.sin(d) * r, 118 - Math.cos(d) * r]; };
const arc = (v1, v2, r) => { const [a, b] = [at(v1, r), at(v2, r)]; return `M${f(a[0])} ${f(a[1])}A${r} ${r} 0 ${((v2 - v1) * 240) / TOP > 180 ? 1 : 0} 1 ${f(b[0])} ${f(b[1])}`; };
function Vacuum({ run, mode, onDone }) {
  const s = useRef({ on: false, v: 0, peak: 0 });
  const [v, setV] = useState(0);
  const max = 370 + (run.seed % 5) * 15;
  useFrames((dt) => {
    const c = s.current;
    const v0 = c.v;
    c.v += ((c.on ? max : 0) - c.v) * Math.min(1, dt / (c.on ? 1 : 0.25));
    if (c.on) c.peak = Math.max(c.peak, c.v);
    if (Math.abs(c.v - v0) > 0.05) setV(c.v);
  });
  const [nx, ny] = at(v, 74);
  const ok = v > VACUUM;
  return html`<p>${mode === 'exam' ? 'The pump is running. Test it.' : ok ? 'It passed 300 mmHg. The unit pulls. Let go.' : 'The pump is running, but open tubing shows almost nothing. Pinch the tubing shut. The gauge has to pass 300 mmHg.'}</p>
    <svg class="kitart" viewBox="0 0 260 190" role="img" aria-label=${`Vacuum gauge, ${Math.round(v)} millimeters of mercury`}>
      <circle class="dial" cx="130" cy="118" r="104" style="clip-path:inset(0 0 22% 0)" />
      ${mode !== 'exam' && html`<path class="zone" d=${arc(VACUUM, TOP, 80)} />`}
      ${[0, 100, 200, 300, 400, 500].map((t) => { const [[a, b], [c, d], [e, g]] = [at(t, 88), at(t, 74), at(t, 56)]; return html`<g key=${t}><path class="tickline" d=${`M${f(a)} ${f(b)}L${f(c)} ${f(d)}`} /><text x=${f(e)} y=${f(g)} text-anchor="middle">${t}</text></g>`; })}
      <path class="needle" d=${`M130 118L${f(nx)} ${f(ny)}`} /><circle cx="130" cy="118" r="8" class="hub" /><text x="130" y="150" text-anchor="middle" class="unit">mmHg</text></svg>
    <${Hold} big label=${s.current.on ? 'Tubing pinched shut\u2026' : 'Hold to pinch the tubing'} hint="or hold the space bar" onDown=${() => { s.current.on = true; s.current.peak = 0; setV(s.current.v + 0.1); }}
      onUp=${() => { s.current.on = false; if (s.current.peak > 40) onDone({ peak: Math.round(s.current.peak) }); }} />`;
}

// ---- the mouth, the catheter, and a thumb ----
const LIPS = 'M30 75Q90 12 150 22Q210 12 270 75Q210 140 150 140Q90 140 30 75Z';
// A circular arrow around the middle of the mouth.
const CIRCLE = 'M187 77A40 28 0 1 1 146 56M146 56l-13 -9M146 56l-12 10';
const MID = [150, 84];
function Mouth({ left, tip, thumb, turn, trail, label, ring, onHole }) {
  // The handle follows the tip a little, like a pen held in the hand.
  const g = [264 + (tip[0] - MID[0]) * 0.3, 2 + (tip[1] - MID[1]) * 0.3];
  const len = Math.hypot(g[0] - tip[0], g[1] - tip[1]);
  const d = [(g[0] - tip[0]) / len, (g[1] - tip[1]) / len];
  const on = (p, k, q = 0) => [p[0] + d[0] * k - d[1] * q, p[1] + d[1] * k + d[0] * q];
  const pt = (p) => `${f(p[0])} ${f(p[1])}`;
  const hole = on(g, 24);
  const nail = on(g, 24, thumb ? -4 : 30);
  const wrist = on(g, 24, thumb ? 56 : 90);
  return html`<svg class="mouth suctionart" viewBox="22 -72 356 218" role="img" aria-label=${`${left > 0 ? 'The mouth is full.' : 'The mouth is clear.'} The control hole is ${thumb ? 'covered' : 'open'}.`}>
    <defs><clipPath id="mouthclip"><path d=${LIPS} /></clipPath></defs>
    <path class="m-in" d=${LIPS} /><rect class="m-fluid" clip-path="url(#mouthclip)" x="0" y=${26 + (1 - left) * 116} width="300" height="150" /><path class="m-line" d=${LIPS} />
    ${turn && html`<g class="m-turn"><path d=${CIRCLE} /><path class="top" d=${CIRCLE} /></g>`}
    ${trail && html`<path class="m-trail" d=${trail} />`}
    <g class="m-cath"><path d=${`M${pt(on(g, 60))}L${pt(on(g, 150))}`} style="stroke-width:7;opacity:.45" /><path d=${`M${pt(tip)}L${pt(g)}`} /><path d=${`M${pt(on(g, 2))}L${pt(on(g, 56))}`} style="stroke-width:23" /><circle cx=${f(tip[0])} cy=${f(tip[1])} r="7" /></g>
    <circle class="hole" cx=${f(hole[0])} cy=${f(hole[1])} r="7" />
    <g class="thumb" onClick=${onHole} style=${onHole ? 'cursor:pointer' : ''}><path class="o" d=${`M${pt(nail)}L${pt(wrist)}`} /><path class="i" d=${`M${pt(nail)}L${pt(wrist)}`} /><circle cx=${f(on(g, 24, thumb ? -5 : 29)[0])} cy=${f(on(g, 24, thumb ? -5 : 29)[1])} r="7.500" /></g>
    ${ring && html`<circle class="ring" cx=${f(hole[0])} cy=${f(hole[1])} r="25" />`}
    ${label && html`<text class="holelabel" x="30" y="-46">${thumb ? 'Hole covered: suction on' : 'Hole open: no suction'}</text>`}</svg>`;
}

const OUT = [246, 34];
const IN = [152, 92];
function Insert({ mode, onDone }) {
  const [thumb, setThumb] = useState(true); // the thumb rests on the hole, as it does when you pick it up
  const [k, setK] = useState(0);
  const go = useRef(false);
  const over = useRef(false);
  useFrames((dt) => {
    if (!go.current || over.current) return;
    const n = Math.min(1, k + dt / (calm() ? 0.01 : 0.7));
    setK(n);
    if (n === 1) { over.current = true; setTimeout(() => onDone({ covered: thumb }), 250); }
  });
  const flip = () => { if (!go.current) setThumb(!thumb); };
  const learn = mode === 'learn' && !go.current;
  return html`<p>${mode === 'learn' ? thumb ? 'Your thumb is on the control hole, so the catheter would suction on the way in. Lift it first.' : 'The hole is open, so nothing pulls. Insert only as far as you can see, to the base of the tongue.' : 'Look at your thumb, then insert the catheter. Tap the thumb to move it.'}</p>
    <${Mouth} left=${1} tip=${OUT.map((o, i) => o + (IN[i] - o) * k)} thumb=${thumb} label=${mode !== 'exam'} ring=${learn && thumb} onHole=${flip} />
    <div class="duo"><button class=${`btn ${learn && thumb ? 'next' : ''}`} onClick=${flip}>${thumb ? 'Lift the thumb' : 'Cover the hole'}</button>
      <button class=${`btn ${learn && !thumb ? 'next' : 'primary'}`} onClick=${() => { go.current = true; setK(0.001); }}>Insert it</button></div>`;
}

// ---- hold until the mouth is clear ----
const CLEAR_AFTER = 7;
const TURN = 1.4; // seconds for one circle of the tip
// The tip circles while it comes out, which makes a spiral toward the lips.
const tipAt = (t) => {
  const out = Math.min(1, t / CLEAR_AFTER);
  const a = (2 * Math.PI * t) / TURN;
  return [118 + 74 * out + Math.cos(a) * 34, 92 - 14 * out + Math.sin(a) * 24];
};
const spiral = (t) => {
  const pts = [];
  for (let u = Math.max(0, t - TURN * 2.2); u < t; u += 0.05) pts.push(tipAt(u));
  return [...pts, tipAt(t)].map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)} ${f(y)}`).join('');
};
function Suction({ mode, onDone }) {
  const t0 = useRef(0);
  const [secs, setSecs] = useState(0);
  const [on, setOn] = useState(false);
  useFrames(() => { if (t0.current) setSecs(now() - t0.current); });
  const help = mode !== 'exam';
  return html`<p>${help ? 'Hold to cover the control hole. That starts the suction. Come out in circles, and let go as soon as the mouth is clear.' : 'Hold to cover the control hole. Let go to end.'}</p>
    <${Mouth} left=${Math.max(0, 1 - secs / CLEAR_AFTER)} tip=${calm() ? MID : tipAt(secs)} thumb=${on} label=${help} turn=${on ? calm() : help} trail=${on && !calm() && spiral(secs)} />
    ${help && html`<div class="suctime"><p class="secs" aria-live="off"><strong>${secs.toFixed(1)}</strong> seconds</p>
      <dl class="times"><div><dt>Adult</dt><dd>15 s</dd></div><div><dt>Child</dt><dd>10 s</dd></div><div><dt>Infant</dt><dd>5 s</dd></div></dl></div>
      <p class="small">These are good practice. On the exam sheet, an adult fails only over 30 seconds. When you let go, 30 seconds start until the first breath.</p>`}
    <${Hold} big label=${on ? 'Suctioning\u2026' : 'Hold to cover the hole'} hint="or hold the space bar" onDown=${(t) => { t0.current = t; setOn(true); }}
      onUp=${(t) => { const d = t - t0.current; t0.current = 0; setOn(false); if (d >= 0.7) onDone({ secs: d, clear: d >= CLEAR_AFTER }); else setSecs(0); }} />`;
}

export const SUCTION_TITLES = { assemble: 'Assemble the suction', vacuum: 'Check the vacuum', insertopen: 'Insert the catheter', suction: 'Suction' };
export const SUCTION_SKILLS = { assemble: Assemble, vacuum: Vacuum, insertopen: Insert, suction: Suction };
