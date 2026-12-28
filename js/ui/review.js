// Quick review: ten questions, weakest steps first. And the ordering drills.
import { useMemo, useState } from '../../vendor/preact-htm.js';
import { html, Icon, plural } from './common.js';
import { Order } from './order.js';
import { shuffle } from '../engine.js';
import { recordStep, weight, recordDrill, drillBest } from '../store.js';

function question(st, step, seed) {
  const { DECIDE, SCENARIO, ACTION, SEQUENCE, STEPS, STEP } = st;
  const label = (x) => ACTION[x]?.label ?? x;
  const situations = DECIDE.filter((d) => d.step === step);
  if (situations.length) {
    const d = situations[seed % situations.length];
    const text = d.text ?? `${d.q ?? ''}The examiner says: \u201c${SCENARIO[d.sc].reply[d.f]}\u201d What do you do?`;
    return { step, text, right: label(d.right), options: shuffle([d.right, ...d.wrong].map(label), seed) };
  }
  // What comes next: distractors come from other groups, so only one answer fits.
  const g = SEQUENCE.findIndex((x) => x.steps.includes(step));
  const before = SEQUENCE.slice(0, g).reverse().find((x) => !x.steps[0].startsWith('@'));
  const mates = new Set([...SEQUENCE[g].steps, ...before.steps]);
  const near = STEPS.filter((s) => !mates.has(s.id) && Math.abs(STEP[s.id].n - STEP[step].n) < 14);
  const wrong = shuffle(near, seed).slice(0, 3).map((s) => s.title);
  const done = before.steps.map((s) => STEP[s].title);
  return {
    step,
    text: `You just finished: ${done.join('; ').toLowerCase().replaceAll('ems', 'EMS').replaceAll('ppe', 'PPE').replaceAll('avpu', 'AVPU')}. Which of these comes next?`,
    right: STEP[step].title,
    options: shuffle([STEP[step].title, ...wrong], seed + 1),
  };
}

export function Review({ st, leave }) {
  const id = st.META.id;
  const [seed, reseed] = useState(() => Math.floor(Math.random() * 1e9));
  const qs = useMemo(() => shuffle(st.STEPS, seed).sort((a, b) => weight(id, b.id) - weight(id, a.id)).slice(0, 10)
    .map((s, i) => question(st, s.id, seed + i * 7)), [seed]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(null);
  const [right, setRight] = useState(0);
  const q = qs[i];
  if (!q) {
    return html`<main class="quiz"><h1>${right} of ${qs.length} right</h1>
      <p>${right === qs.length ? 'Those steps will wait a few days before they come back.' : 'The ones you missed come back first next time.'}</p>
      <div class="row"><button class="btn primary" onClick=${() => { setI(0); setRight(0); setPicked(null); reseed(seed + 1); }}>Ten more</button>
      <button class="btn" onClick=${leave}>${st.META.short} station</button></div></main>`;
  }
  const pick = (o) => {
    if (picked) return;
    setPicked(o);
    const ok = o === q.right;
    if (ok) setRight(right + 1);
    recordStep(id, q.step, ok);
  };
  return html`<main class="quiz">
    <button class="btn quiet" onClick=${leave}><${Icon} name="back" size=${20} /> ${st.META.short} station</button>
    <p class="count">Question ${i + 1} of ${qs.length}</p>
    <h1>${q.text}</h1>
    <ul class="options">${q.options.map((o) => html`<li key=${o}><button disabled=${!!picked && o !== picked && o !== q.right}
      class=${picked ? (o === q.right ? 'right' : o === picked ? 'wrong' : '') : ''} onClick=${() => pick(o)}>${o}</button></li>`)}</ul>
    ${picked && html`<div class="after" role="status"><p><strong>${picked === q.right ? 'Right.' : `Answer: ${q.right}${/[.?]$/.test(q.right) ? '' : '.'}`}</strong> ${st.STEP[q.step].why}</p>
      <button class="btn primary" onClick=${() => { setPicked(null); setI(i + 1); }}>${i + 1 < qs.length ? 'Next question' : 'See the result'}</button></div>`}
  </main>`;
}

export function OrderDrills({ st, leave, id, go }) {
  const { ORDER_SETS, META } = st;
  const base = `/${META.id}/order`;
  // Trauma came first and keeps its short keys, so saved results still count.
  const key = (x) => (META.id === 'trauma' ? x : `${META.id}:${x}`);
  const [round, setRound] = useState(0);
  const set = ORDER_SETS.find((s) => s.id === id);
  if (set) {
    const next = ORDER_SETS[ORDER_SETS.indexOf(set) + 1];
    return html`<main class="quiz"><button class="btn quiet" onClick=${() => go(base)}><${Icon} name="back" size=${20} /> All sequences</button>
      <h1>${set.name}</h1><p>${set.hint}</p>
      <${Order} key=${`${id}${round}`} set=${set} doneLabel=${next ? `Next: ${next.name}` : 'Done'}
        onDone=${(m) => { recordDrill(key(id), m); setRound(round + 1); go(next ? `${base}/${next.id}` : base); }} /></main>`;
  }
  return html`<main class="quiz"><button class="btn quiet" onClick=${leave}><${Icon} name="back" size=${20} /> ${META.short} station</button>
    <h1>Put it in order</h1><p>Rebuild each sequence from memory. Start with the big picture.</p>
    <ul class="sets">${ORDER_SETS.map((s) => { const best = drillBest(key(s.id)); return html`<li key=${s.id}><button onClick=${() => go(`${base}/${s.id}`)}><strong>${s.name}</strong><span>${s.hint}</span>
      <em>${best === undefined ? plural(s.items.length, 'item') : best === 0 ? 'Perfect' : `Best: ${plural(best, 'wrong pick')}`}</em></button></li>`; })}</ul></main>`;
}
