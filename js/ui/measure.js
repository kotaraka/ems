// Taking real vital signs: a pressure gauge you pump and release, a pulse you
// feel, and breaths you count. The numbers belong to the healthy person playing
// the patient, as on exam day.
import { useEffect, useRef, useState } from '../../vendor/preact-htm.js';
import { html, calm } from './common.js';

let audio;
function thump(freq = 95, dur = 0.09, gain = 0.5) {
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
  } catch { /* no sound here: the picture shows the beat too */ }
}

// Calls tick(seconds) on every frame while mounted.
function useFrames(tick) {
  const fn = useRef(tick);
  fn.current = tick;
  useEffect(() => {
    let id; let t = performance.now();
    const loop = (n) => { fn.current(Math.min(0.1, (n - t) / 1000)); t = n; id = requestAnimationFrame(loop); };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, []);
}

const num = (v) => { const n = parseInt(v, 10); return Number.isFinite(n) ? n : null; };

export function Measure({ action, run, onDone }) {
  const props = { run, mode: run.mode, onDone };
  if (action.measure === 'bp') return html`<${Pressure} ...${props} />`;
  return html`<${Count} ...${props} what=${action.measure} />`;
}

function Foot({ ready, submit, mode, skip }) {
  return html`<div class="row"><button class="btn primary" disabled=${!ready} onClick=${submit}>Report it</button>
    ${mode !== 'exam' && html`<button class="btn quiet" onClick=${skip}>${mode === 'learn' ? 'Skip measuring' : 'Skip, counts as missed'}</button>`}</div>`;
}
function Num({ label, value, set }) {
  return html`<label class="num-in"><span>${label}</span><input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off"
    value=${value} onInput=${(e) => set(e.target.value.replace(/\D/g, ''))} /></label>`;
}

// ---- blood pressure ----
const ANG = (p) => -135 + (Math.min(300, p) / 300) * 270;
const TICKS = Array.from({ length: 61 }, (_, i) => i * 5);
function Pressure({ run, mode, onDone }) {
  const { sys, dia, hr } = run.actual;
  const s = useRef({ p: 0, goal: 0, beat: 0, kick: 0, hush: 0 });
  const [open, setOpen] = useState(false);
  const [pumped, setPumped] = useState(false);
  const [top, setTop] = useState('');
  const [bottom, setBottom] = useState('');
  const needle = useRef(null);
  const drum = useRef(null);

  useFrames((dt) => {
    const c = s.current;
    if (open) {
      c.p = Math.max(0, c.p - (c.p > sys + 45 ? 12 : c.p < dia - 12 ? 30 : 4.5) * dt);
      c.goal = c.p;
      if (c.p === 0) setOpen(false);
    } else if (c.p < c.goal) c.p = Math.min(c.goal, c.p + 110 * dt);
    c.beat += (dt * hr) / 60;
    if (c.beat >= 1) {
      c.beat -= 1;
      if (c.p <= sys && c.p >= dia && (open || c.p === c.goal)) { c.kick = 1; thump(); }
    }
    c.kick = Math.max(0, c.kick - dt * 5);
    needle.current?.setAttribute('transform', `rotate(${ANG(c.p + (calm() ? 0 : c.kick * 2.5))} 150 150)`);
    drum.current?.style.setProperty('--k', c.kick.toFixed(2));
  });

  const pump = () => { s.current.goal = Math.min(260, Math.max(s.current.p, s.current.goal) + 30); setOpen(false); setPumped(true); };
  const a = num(top);
  const b = num(bottom);
  return html`<div class="measure">
    ${mode === 'exam' ? null : html`<p>Pump past the point where the thumps stop, to about 160 to 180. Open the valve and watch the needle. <strong>First thump</strong> is the top number, <strong>last thump</strong> is the bottom number.</p>`}
    <div class="gauge-row">
      <svg class="gauge" viewBox="0 0 300 300" role="img" aria-label="Pressure gauge">
        <circle cx="150" cy="150" r="143" class="g-face" />
        ${TICKS.map((t) => { const r = (ANG(t) - 90) * (Math.PI / 180); const big = t % 20 === 0; const mid = t % 10 === 0; const i = big ? 112 : mid ? 118 : 124;
    return html`<g key=${t}><line x1=${150 + i * Math.cos(r)} y1=${150 + i * Math.sin(r)} x2=${150 + 132 * Math.cos(r)} y2=${150 + 132 * Math.sin(r)} class=${big ? 'g-big' : 'g-small'} />
      ${big && html`<text x=${150 + 93 * Math.cos(r)} y=${150 + 93 * Math.sin(r)}>${t}</text>`}</g>`; })}
        <text x="150" y="222" class="g-unit">mmHg</text>
        <g ref=${needle}><path d="M147 168L150 28L153 168Z" class="g-needle" /></g><circle cx="150" cy="150" r="11" class="g-hub" />
      </svg>
      <div class="gauge-side">
        <div class="drum" ref=${drum}><i></i><span>Stethoscope</span></div>
        <button class="btn" onClick=${pump}>Pump</button>
        <button class="btn" onClick=${() => setOpen(!open)} disabled=${!pumped}>${open ? 'Close valve' : 'Open valve'}</button>
      </div>
    </div>
    <div class="nums"><${Num} label="Top (systolic)" value=${top} set=${setTop} /><${Num} label="Bottom (diastolic)" value=${bottom} set=${setBottom} /></div>
    <${Foot} mode=${mode} ready=${a !== null && b !== null && a > b} submit=${() => onDone({ sys: a, dia: b })} skip=${() => onDone({ skip: true })} />
  </div>`;
}

// ---- pulse and respirations ----
function Count({ run, mode, what, onDone }) {
  const pulse = what === 'hr';
  const rate = pulse ? run.actual.hr : run.actual.rr;
  const s = useRef({ phase: (run.seed % 100) / 100, left: 0, kick: 0 });
  const [timer, setTimer] = useState(null); // { total, left }
  const [over, setOver] = useState(null);
  const [value, setValue] = useState('');
  const dot = useRef(null);

  useFrames((dt) => {
    const c = s.current;
    c.phase += (dt * rate) / 60;
    if (c.phase >= 1) {
      c.phase -= 1;
      c.kick = 1;
      if (pulse) { thump(70, 0.06, 0.25); try { navigator.vibrate?.(35); } catch { /* fine */ } }
    }
    c.kick = Math.max(0, c.kick - dt * 4.5);
    // A breath rises for 40 percent of the cycle, then falls and rests.
    const ph = c.phase;
    const lift = ph < 0.4 ? Math.sin((ph / 0.4) * (Math.PI / 2)) : ph < 0.8 ? Math.cos(((ph - 0.4) / 0.4) * (Math.PI / 2)) : 0;
    dot.current?.style.setProperty('--k', (pulse ? c.kick : lift).toFixed(3));
    if (c.left > 0) {
      c.left -= dt;
      if (c.left <= 0) { setOver(timer.total); setTimer(null); } else setTimer((t) => (t && Math.ceil(c.left) !== t.left ? { ...t, left: Math.ceil(c.left) } : t));
    }
  });

  const start = (n) => { s.current.left = n; setTimer({ total: n, left: n }); setOver(null); };
  const v = num(value);
  return html`<div class="measure">
    ${mode === 'exam' ? null : html`<p>${pulse
      ? 'Your fingers are on the wrist. Start a count and count the beats. 15 seconds times 4, or 30 seconds times 2.'
      : 'Watch the chest rise. Start a count and count the breaths. 30 seconds times 2 is accurate enough.'}</p>`}
    <div class=${`feel ${what}`} ref=${dot}>
      ${pulse
    ? html`<svg viewBox="0 0 300 170" role="img" aria-label="Pulse at the wrist"><path class="wrist" d="M-6 52Q90 40 160 46Q210 50 306 26M-6 132Q90 146 160 136Q210 130 306 150" /><circle class="beat" cx="150" cy="91" r="24" /></svg>`
    : html`<svg viewBox="0 0 300 170" role="img" aria-label="The chest rises and falls"><path class="floor" d="M10 140H290" /><g class="chestwall"><path d="M10 140Q22 82 92 74Q150 66 208 80Q276 96 290 140" /></g></svg>`}
    </div>
    <div class="timer" role="status">${timer
      ? html`<strong>${timer.left}</strong><span>seconds left. Keep counting.</span>`
      : html`${over && html`<span>${mode === 'exam' ? 'Time.' : `Time. Multiply your count by ${60 / over}.`}</span>`}
        <button class="btn" onClick=${() => start(15)}>Count for 15 seconds</button><button class="btn" onClick=${() => start(30)}>30 seconds</button>`}</div>
    <div class="nums"><${Num} label=${pulse ? 'Beats per minute' : 'Breaths per minute'} value=${value} set=${setValue} /></div>
    <${Foot} mode=${mode} ready=${v !== null && v > 0} submit=${() => onDone({ value: v })} skip=${() => onDone({ skip: true })} />
  </div>`;
}
