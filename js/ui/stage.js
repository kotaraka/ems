// The manikin in the middle of the room, and everything you can tap around it.
import { useEffect, useMemo, useRef, useState } from '../../vendor/preact-htm.js';
import { html, Icon, calm } from './common.js';
import { manikinSvg, ZOOM, ANCHOR, F_ANCHOR } from '../art/body.js';

export const toolsIn = (run) => run.st.TOOLS[run.view === 'scene' ? 'scene' : 'patient'];

export function Tools({ run, target, point, onTarget }) {
  const { TARGETS } = run.st;
  return html`<nav class="tools" aria-label="Tools">
    ${toolsIn(run).map((t) => html`<button key=${t} class=${`tool ${target === t ? 'on' : ''} ${point === t ? 'point' : ''}`}
      aria-pressed=${target === t} onClick=${() => onTarget(t)}><${Icon} name=${t} size=${26} /><span>${TARGETS[t].name}</span></button>`)}
  </nav>`;
}

export function Stage({ run, target, point, onTarget, onView, wide }) {
  const { TARGETS } = run.st;
  const vitals = run.st.monitor(run);
  const limit = run.mode === 'practice' ? run.window() : null;
  const far = run.view === 'scene';
  const back = run.view === 'back';
  const box = useRef(null);
  const svg = useRef(null);
  const now = useRef(ZOOM.all);
  const [size, setSize] = useState([0, 0]);
  const region = !far && ZOOM[target] && (TARGETS[target].view === 'back') === back ? target : null;
  const art = useMemo(() => manikinSvg({ back, female: run.sc.female }), [back, run.sc]);

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setSize([e.contentRect.width, e.contentRect.height]));
    ro.observe(box.current);
    return () => ro.disconnect();
  }, []);

  // Glide to the region instead of jumping, so you keep your bearings.
  useEffect(() => {
    const to = ZOOM[region ?? 'all'];
    const from = now.current;
    const set = (b) => { now.current = b; svg.current?.setAttribute('viewBox', b.map((v) => v.toFixed(1)).join(' ')); };
    if (calm()) { set(to); return undefined; }
    let raf; let t0;
    const step = (t) => {
      t0 ??= t;
      const k = Math.min(1, (t - t0) / 300);
      const e = 1 - (1 - k) ** 3;
      set(from.map((v, i) => v + (to[i] - v) * e));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [region]);

  const click = (e) => {
    if (far) { onTarget('victim'); return; }
    const r = e.target.closest?.('[data-region]');
    if (r) onTarget(r.dataset.region);
  };
  const list = far ? [] : Object.keys(TARGETS).filter((t) => ZOOM[t] && TARGETS[t].view === (back ? 'back' : 'patient'));

  return html`<div class=${`stage ${far ? 'far' : ''}`} ref=${box} data-focus=${region ?? ''} data-point=${point ?? ''}>
    <div class="sr-list">${list.map((t) => html`<button key=${t} onClick=${() => onTarget(t)}>${TARGETS[t].name}</button>`)}</div>
    <svg ref=${svg} class="manikin" viewBox="0 0 420 880" onClick=${click} role="img"
      aria-label=${back ? 'The manikin, seen from the back' : 'The manikin, seen from the front'}
      dangerouslySetInnerHTML=${{ __html: art }}></svg>
    ${far && html`<button class=${`approach ${point === 'victim' ? 'point' : ''}`} onClick=${() => onTarget('victim')}>Go to the patient</button>`}
    ${!region && html`<${Findings} run=${run} size=${size} back=${back} wide=${wide} />`}
    ${vitals.length > 0 && !region && html`<dl class="monitor">${vitals.map(([k, v]) => html`<div key=${k}><dt>${k}</dt><dd>${v}</dd></div>`)}</dl>`}
    ${limit && html`<p class=${`limit ${limit.left < 8 ? 'low' : ''}`} role="timer">${limit.label} <strong>${Math.max(0, Math.ceil(limit.left))}</strong> s</p>`}
    ${!far && html`<div class="stage-btns">
      ${region && html`<button class="mini" onClick=${() => onTarget(null)}><${Icon} name="zoomout" size=${20} /> Whole body</button>`}
      ${run.acted.has('roll') && html`<button class="mini" onClick=${onView}><${Icon} name="turn" size=${20} /> ${back ? 'Roll back' : 'See the back'}</button>`}
    </div>`}
    ${!region && !back && !far && wide && html`<p class="sides"><span>Patient\u2019s right</span><span>Patient\u2019s left</span></p>`}
  </div>`;
}

// What you have found so far. A treated injury replaces the untreated one.
export function findingsOf(run) {
  const marks = run.sc.marks;
  const hidden = new Set(Object.keys(marks).filter((k) => run.acted.has(k)).flatMap((k) => marks[k].over ?? []));
  return Object.keys(marks).filter((k) => run.acted.has(k) && !hidden.has(k)).map((k) => ({ id: k, ...marks[k] }));
}

function Findings({ run, size: [w, h], back, wide }) {
  if (!w) return null;
  const scale = Math.min(w / 420, h / 880);
  const ox = (w - 420 * scale) / 2;
  const oy = (h - 880 * scale) / 2;
  // A wound on the back shows only when you see the back.
  const here = findingsOf(run).filter((m) => (run.st.TARGETS[m.region].view === 'back') === back);
  const items = here.map((m) => { const [x, y] = m.at ?? (run.sc.female ? F_ANCHOR : ANCHOR)[m.region]; return { ...m, x: ox + x * scale, y: oy + y * scale }; });
  if (!wide) return html`${items.map((m) => html`<span key=${m.id} class="pin" style=${`left:${m.x}px;top:${m.y}px`}></span>`)}`;
  const rows = run.st.monitor(run).length;
  const side = { left: [], right: [] };
  for (const m of [...items].sort((a, b) => a.y - b.y)) {
    const s = m.region.endsWith('R') ? 'left' : m.region.endsWith('L') ? 'right'
      : m.at ? (m.at[0] < 210 ? 'left' : 'right') // the patient's left is on our right
      : side.left.length <= side.right.length ? 'left' : 'right';
    side[s].push(m);
  }
  for (const s of ['left', 'right']) {
    let min = s === 'left' && rows ? 50 + rows * 30 : 36;
    for (const m of side[s]) { m.ly = Math.max(min, m.y); min = m.ly + 62; }
  }
  const gap = Math.max(120, ox - 4);
  return html`<svg class="leaders" width=${w} height=${h} aria-hidden="true">
      ${side.left.map((m) => html`<g key=${m.id}><path d=${`M${gap - 6} ${m.ly}L${m.x} ${m.y}`} /><circle cx=${m.x} cy=${m.y} r="4.500" /></g>`)}
      ${side.right.map((m) => html`<g key=${m.id}><path d=${`M${w - gap + 6} ${m.ly}L${m.x} ${m.y}`} /><circle cx=${m.x} cy=${m.y} r="4.500" /></g>`)}
    </svg>
    ${['left', 'right'].map((s) => side[s].map((m) => html`<p key=${m.id} class=${`callout ${s}`} style=${`top:${m.ly}px;width:${gap - 24}px`}>${m.text}</p>`))}`;
}
