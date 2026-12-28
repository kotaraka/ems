// Hands-on skills. Each one collects what you did and hands it to js/grade.js.
// Learn shows the timing, Practice shows some of it, Exam shows none.
import { useEffect, useRef, useState } from '../../vendor/preact-htm.js';
import { html, calm } from './common.js';
import { Hold, ChestWall, useFrames, thump, now } from './live.js';
import { cycles, setRate, LIMIT, PADS } from '../grade.js';
import { manikinSvg } from '../art/body.js';
import { LIMB_SKILLS, LIMB_TITLES } from './limb.js';

export const TITLES = {
  check: 'Breathing and pulse', suction: 'Suction', firstBreaths: 'First breaths', minute: 'One full minute', cpr: 'CPR', pads: 'AED pads', ...LIMB_TITLES,
};

export function Skill({ action, run, onDone }) {
  const C = { check: Check, suction: Suction, firstBreaths: Breaths, minute: Breaths, cpr: Cpr, pads: Pads, ...LIMB_SKILLS }[action.skill];
  return html`<div class="skill"><${C} run=${run} mode=${run.mode} what=${action.skill} onDone=${onDone} />
    ${run.mode !== 'exam' && html`<button class="btn quiet" onClick=${() => onDone({ skip: true })}>${run.mode === 'learn' ? 'Skip this part' : 'Skip, counts as missed'}</button>`}</div>`;
}

const Secs = ({ v }) => html`<p class="secs" aria-live="off"><strong>${v.toFixed(1)}</strong> seconds</p>`;

// ---- hold for 5 to 10 seconds ----
function Check({ run, mode, onDone }) {
  const s = useRef({ t0: 0, phase: 0, kick: 0 });
  const [secs, setSecs] = useState(0);
  const [on, setOn] = useState(false);
  const dot = useRef(null);
  const pulse = run.sc.pulse ?? 0;
  useFrames((dt) => {
    const c = s.current;
    if (c.t0) {
      if (mode !== 'exam') setSecs(now() - c.t0);
      c.phase += (dt * pulse) / 60;
      if (c.phase >= 1) { c.phase -= 1; c.kick = 1; thump(60, 0.06, 0.12); try { navigator.vibrate?.(20); } catch { /* fine */ } }
    }
    c.kick = Math.max(0, c.kick - dt * 4);
    dot.current?.style.setProperty('--k', (c.kick * 0.55).toFixed(2));
  });
  return html`<p>${mode === 'exam' ? 'Hold for as long as you check. Count in your head.' : 'Hold while you feel the neck and watch the chest. Count out loud. Let go between 5 and 10 seconds.'}</p>
    <div class="two">
      <figure><${ChestWall} label="The chest is not moving" /><figcaption>Chest</figcaption></figure>
      <figure><div class="feel hr" ref=${dot}><svg viewBox="0 0 300 150" role="img" aria-label="Pulse at the neck"><path class="wrist" d="M80 -6Q96 70 60 156M220 -6Q204 70 240 156" /><circle class="beat" cx="150" cy="75" r="24" style="transform-origin:150px 75px" /></svg></div><figcaption>Neck</figcaption></figure>
    </div>
    ${mode !== 'exam' && html`<${Secs} v=${secs} />`}
    <${Hold} big label=${on ? 'Checking\u2026' : 'Hold to check'} hint="or hold the space bar" onDown=${(t) => { s.current = { t0: t, phase: 0.4, kick: 0 }; setOn(true); }}
      onUp=${(t) => { const d = t - s.current.t0; s.current.t0 = 0; setOn(false); if (d >= 0.7) onDone({ secs: d }); else setSecs(0); }} />`;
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
  return [...pts, tipAt(t)].map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
};
// A circular arrow around the middle of the mouth.
const CIRCLE = 'M187 77A40 28 0 1 1 146 56M146 56l-13 -9M146 56l-12 10';
function Suction({ mode, onDone }) {
  const t0 = useRef(0);
  const [secs, setSecs] = useState(0);
  const [on, setOn] = useState(false);
  useFrames(() => { if (t0.current) setSecs(now() - t0.current); });
  const left = Math.max(0, 1 - secs / CLEAR_AFTER);
  const [tx, ty] = calm() ? [150, 84] : tipAt(secs);
  return html`<p>${mode === 'exam' ? 'Hold to suction on the way out. Let go to end.' : 'Hold to suction on the way out, moving the tip in circles. Let go as soon as the mouth is clear. When you let go, 30 seconds start until the first breath.'}</p>
    <svg class="mouth" viewBox="0 0 300 150" role="img" aria-label=${left > 0 ? 'The mouth is full' : 'The mouth is clear'}>
      <defs><clipPath id="mouthclip"><path d="M30 75Q90 12 150 22Q210 12 270 75Q210 140 150 140Q90 140 30 75Z" /></clipPath></defs>
      <path class="m-in" d="M30 75Q90 12 150 22Q210 12 270 75Q210 140 150 140Q90 140 30 75Z" />
      <rect class="m-fluid" clip-path="url(#mouthclip)" x="0" y=${26 + (1 - left) * 116} width="300" height="150" />
      <path class="m-line" d="M30 75Q90 12 150 22Q210 12 270 75Q210 140 150 140Q90 140 30 75Z" />
      ${((!on && mode !== 'exam') || (on && calm())) && html`<g class="m-turn"><path d=${CIRCLE} /><path class="top" d=${CIRCLE} /></g>`}
      ${on && !calm() && html`<path class="m-trail" d=${spiral(secs)} />`}
      ${(on || mode !== 'exam') && html`<g class="m-cath"><path d=${`M304 -8Q${((304 + tx) / 2 + 14).toFixed(1)} ${(ty / 2 - 16).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}`} /><circle cx=${tx.toFixed(1)} cy=${ty.toFixed(1)} r="7" /></g>`}</svg>
    ${mode !== 'exam' && html`<${Secs} v=${secs} />`}
    <${Hold} big label=${on ? 'Suctioning\u2026' : 'Hold to suction'} hint="or hold the space bar" onDown=${(t) => { t0.current = t; setOn(true); }}
      onUp=${(t) => { const d = t - t0.current; t0.current = 0; setOn(false); if (d >= 0.7) onDone({ secs: d, clear: d >= CLEAR_AFTER }); else setSecs(0); }} />`;
}

// How far the chest is up for a squeeze of s seconds.
const rise = (s) => Math.min(1.25, s / 0.95);
const PACE = 5.5;

// ---- two first breaths, or one full minute ----
function Breaths({ mode, what, onDone }) {
  const full = what === 'minute';
  const s = useRef({ breaths: [], down: 0, k: 0, over: false });
  const [t, setT] = useState(0); // seconds since the first squeeze
  const [n, setN] = useState(0);
  const wall = useRef(null);
  const end = () => { const c = s.current; if (!c.over) { c.over = true; onDone({ breaths: c.breaths }); } };
  useFrames((dt) => {
    const c = s.current;
    c.k = c.down ? rise(now() - c.down) : Math.max(0, c.k - dt * 1.6);
    wall.current?.style.setProperty('--k', c.k.toFixed(3));
    const first = c.breaths[0]?.[0] ?? c.down;
    if (first && full) { const e = now() - first; setT(e); if (e >= 60 && !c.down) end(); } else if (first) setT(now() - first);
    if (!full && c.breaths.length >= 2 && !c.down && c.k === 0) end();
  });
  const lastAt = s.current.breaths.at(-1)?.[0];
  const wait = lastAt && !s.current.down ? Math.min(1, (now() - lastAt) / PACE) : s.current.down || !lastAt ? 1 : 0;
  return html`<p>${full
    ? mode === 'exam' ? 'Ventilate until the examiner stops you. The first squeeze starts the minute.' : 'The first squeeze starts the minute. Hold for about one second, let go, and wait. One breath every 5 to 6 seconds.'
    : 'Give two breaths. Squeeze for about one second, until the chest rises, then let go.'}</p>
    <${ChestWall} refTo=${wall} label="The chest rises when you squeeze" />
    ${full && mode === 'learn' && html`<div class="pace"><i style=${`width:${Math.round(wait * 100)}%`}></i><span>${wait >= 1 ? 'Squeeze now' : 'Wait'}</span></div>`}
    ${mode !== 'exam' && html`<p class="tally">${full ? html`<strong>${Math.floor(Math.min(60, t))}</strong> of 60 seconds${mode === 'learn' ? html`, <strong>${n}</strong> breaths` : ''}` : html`<strong>${n}</strong> of 2 breaths`}</p>`}
    <${Hold} big label="Squeeze the bag" hint="or hold the space bar" onDown=${(x) => { s.current.down = x; }}
      onUp=${(x) => { const c = s.current; if (c.over) return; if (x - c.down > 0.08) c.breaths.push([c.down, x]); c.down = 0; setN(c.breaths.length); }} />`;
}

// ---- 30 to 2, in real time ----
const GOAL = { learn: 1, practice: 2, exam: 5 };
const BEAT = 60 / 110;
function Cpr({ mode, onDone }) {
  const goal = GOAL[mode];
  const s = useRef({ presses: [], breaths: [], down: 0, sq: 0, d: 0, k: 0, over: false, beat: 0 });
  const [, draw] = useState(0);
  const wall = useRef(null);
  const needle = useRef(null);
  const c = s.current;
  const cs = cycles(c);
  const cur = cs.at(-1);
  const count = cur?.presses.length ?? 0;
  const puffs = cur?.breaths.length ?? 0;
  const check = () => {
    const all = cycles(c);
    if (!c.over && (all.length > goal || (all.length === goal && all.at(-1).breaths.length >= 2))) {
      c.over = true;
      if (all.length > goal) c.presses.pop();
      setTimeout(() => onDone({ presses: c.presses, breaths: c.breaths }), 500);
    }
    draw((x) => x + 1);
  };
  useFrames((dt) => {
    c.d = c.down ? Math.min(1, c.d + dt / 0.09) : Math.max(0, c.d - dt / 0.11);
    c.k = c.sq ? rise(now() - c.sq) : Math.max(0, c.k - dt * 1.8);
    wall.current?.style.setProperty('--k', (c.k - c.d * 0.95).toFixed(3));
    needle.current?.style.setProperty('--d', c.d.toFixed(3));
    // Learn: a steady click at 110 while you compress.
    if (mode === 'learn' && !c.over && puffs === 0 && count > 0 && count < 30) {
      c.beat += dt;
      if (c.beat >= BEAT) { c.beat -= BEAT; thump(420, 0.03, 0.18); }
    } else c.beat = 0;
  });
  const recent = cur && puffs === 0 ? cur.presses.slice(-6) : [];
  const r = recent.length >= 4 ? Math.round(setRate(recent)) : null;
  const shallow = recent.filter(([a, b]) => b - a < LIMIT.press).length;
  const lean = recent.slice(1).filter((p, i) => p[0] - recent[i][1] < LIMIT.recoil).length;
  const tip = r === null ? null : shallow > 2 ? 'Press deeper: hold a moment' : lean > 2 ? 'Let the chest come all the way up' : r < 100 ? 'Faster' : r > 120 ? 'Slower' : 'Good';
  return html`<p>${mode === 'exam'
    ? 'Five cycles. Count for yourself.'
    : html`${mode === 'learn' ? 'One cycle' : 'Two cycles'}: 30 compressions, then 2 breaths. Press down, then let go completely.${mode === 'practice' ? ' The exam asks for five.' : ''}`}</p>
    <div class="cprview"><${ChestWall} refTo=${wall} label="The chest goes down when you press" />
      ${mode !== 'exam' && html`<div class="depth" ref=${needle} aria-hidden="true"><i class="band"></i><i class="mark"></i><span>2 in</span></div>`}</div>
    ${mode !== 'exam' && html`<div class="cprinfo" role="status">
      <p class="tally"><strong>${puffs ? puffs : count}</strong> ${puffs ? 'of 2 breaths' : 'compressions'}</p>
      <p class="tally">Cycle <strong>${Math.max(1, Math.min(goal, cs.length))}</strong> of ${goal}</p>
      <p class=${`tip ${tip === 'Good' ? 'good' : ''}`}>${tip ? html`${r} a minute. ${tip}` : ''}</p></div>`}
    <div class="cprbtns">
      <${Hold} big label="Compress" hint="space bar" onDown=${(x) => { c.down = x; thump(80, 0.07, 0.3); }}
        onUp=${(x) => { if (c.over || !c.down) return; c.presses.push([c.down, x]); c.down = 0; check(); }} />
      <${Hold} label="Squeeze bag" hint="B key" code="KeyB" onDown=${(x) => { c.sq = x; }}
        onUp=${(x) => { if (c.over || !c.sq) return; if (x - c.sq > 0.08 && c.presses.length) c.breaths.push([c.sq, x]); c.sq = 0; check(); }} />
    </div>`;
}

// ---- two pads on a bare chest ----
function Pads({ mode, onDone }) {
  const [at, setAt] = useState([]);
  const svg = useRef(null);
  const [art] = useState(() => manikinSvg());
  const tap = (e) => {
    const m = svg.current.getScreenCTM().inverse();
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
    const near = at.findIndex(([x, y]) => Math.hypot(x - p.x, y - p.y) < 22);
    if (near >= 0) setAt(at.filter((_, i) => i !== near));
    else if (at.length < 2) setAt([...at, [p.x, p.y]]);
  };
  return html`<p>The chest is bare and dry. Tap where each pad goes. Tap a pad to take it off.</p>
    <svg ref=${svg} class="padboard manikin" viewBox="90 140 240 215" onClick=${tap} role="img" aria-label="The bare chest">
      <g dangerouslySetInnerHTML=${{ __html: art }}></g>
      ${mode === 'learn' && PADS.map((t) => html`<rect key=${t.x} class="ghost" x=${t.x - 17} y=${t.y - 22} width="34" height="44" rx="6" />`)}
      ${at.map(([x, y], i) => html`<g key=${i} class="pad"><rect x=${x - 17} y=${y - 22} width="34" height="44" rx="6" /><path d=${`M${x + 2} ${y - 10}l-7 12h9l-3 10`} /></g>`)}
    </svg>
    <p class="sidesline"><span>Patient\u2019s right</span><span>Patient\u2019s left</span></p>
    <div class="row"><button class="btn primary" disabled=${at.length !== 2} onClick=${() => onDone({ at })}>Attach the pads</button></div>`;
}
