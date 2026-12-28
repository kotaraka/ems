// Quick review: ten questions, weakest steps first. And the ordering drills.
import { useMemo, useState } from '../../vendor/preact-htm.js';
import { html, Icon, plural } from './common.js';
import { Order } from './order.js';
import { shuffle } from '../engine.js';
import { STEPS, STEP, SEQUENCE, ACTION, ORDER_SETS } from '../stations/trauma.js';
import { SCENARIO } from '../stations/trauma-scenarios.js';
import { recordStep, weight, recordDrill, drillBest } from '../store.js';

// Situations with one right move. f = reply used as the question.
const DECIDE = [
  { step: 'chestinj', sc: 'moto', f: 'breathing', right: 'seal', wrong: ['pressure', 'bvm', 'chestclear'] },
  { step: 'adjunct', sc: 'moto', f: 'airwaycheck', right: 'noadjunct', wrong: ['opa', 'npa', 'suction'] },
  { step: 'airway', sc: 'roof', f: 'airwaycheck', right: 'jaw', wrong: ['tilt', 'npa', 'nrb'] },
  { step: 'ventilation', sc: 'roof', f: 'breathing', right: 'bvm', wrong: ['nrb', 'nc', 'ventok'] },
  { step: 'bleeding', sc: 'saw', f: 'pressure', right: 'tourniquet', wrong: ['dress', 'legsup', 'blanket'], q: 'You press hard on a thigh wound. ' },
  { step: 'shock', sc: 'tree', f: 'skin', right: 'blanket', wrong: ['legsup', 'pressure', 'nc'], q: 'Fast, weak pulse. ' },
  { step: 'wounds', sc: 'tree', f: 'pelvis', right: 'binder', wrong: ['pelvisrock', 'splint', 'legsup'], q: 'You press on the pelvis. ' },
  { step: 'transport', sc: 'tree', f: 'sweep', right: 'transport', wrong: ['stay', 'pelvisrock', 'roll'], q: 'The patient is in shock. ' },
  { step: 'reassess', sc: 'moto', text: 'The patient is unstable. How often do you reassess?', right: 'reassess5', wrong: ['reassess15'] },
  { step: 'ppe', sc: 'moto', text: 'The examiner says you may begin. What is first?', right: 'ppe', wrong: ['safe', 'moi', 'approach'] },
  { step: 'safe', sc: 'moto', text: 'PPE is on. What has to happen before you approach?', right: 'safe', wrong: ['approach', 'impression', 'airwaycheck'] },
];

function question(step, seed) {
  const situations = DECIDE.filter((d) => d.step === step);
  if (situations.length) {
    const d = situations[seed % situations.length];
    const text = d.text ?? `${d.q ?? ''}The examiner says: \u201c${SCENARIO[d.sc].reply[d.f]}\u201d What do you do?`;
    return { step, text, right: ACTION[d.right].label, options: shuffle([d.right, ...d.wrong].map((x) => ACTION[x].label), seed) };
  }
  // What comes next: distractors come from other groups, so only one answer fits.
  const g = SEQUENCE.findIndex((x) => x.steps.includes(step));
  const before = SEQUENCE.slice(0, g).reverse().find((x) => !x.steps[0].startsWith('@'));
  const mates = new Set([...SEQUENCE[g].steps, ...(before?.steps ?? [])]);
  const near = STEPS.filter((s) => !mates.has(s.id) && Math.abs(STEP[s.id].n - STEP[step].n) < 14);
  const wrong = shuffle(near, seed).slice(0, 3).map((s) => s.title);
  const done = before.steps.map((s) => STEP[s].title);
  return {
    step,
    text: `You just finished: ${done.join('; ').toLowerCase()}. Which of these comes next?`,
    right: STEP[step].title,
    options: shuffle([STEP[step].title, ...wrong], seed + 1),
  };
}

export function Review({ leave, go }) {
  const [seed, reseed] = useState(() => Math.floor(Math.random() * 1e9));
  const qs = useMemo(() => shuffle(STEPS, seed).sort((a, b) => weight('trauma', b.id) - weight('trauma', a.id)).slice(0, 10)
    .map((s, i) => question(s.id, seed + i * 7)), [seed]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(null);
  const [right, setRight] = useState(0);
  const q = qs[i];
  if (!q) {
    return html`<main class="quiz"><h1>${right} of ${qs.length} right</h1>
      <p>${right === qs.length ? 'Those steps will wait a few days before they come back.' : 'The ones you missed come back first next time.'}</p>
      <div class="row"><button class="btn primary" onClick=${() => { setI(0); setRight(0); setPicked(null); reseed(seed + 1); }}>Ten more</button>
      <button class="btn" onClick=${leave}>Trauma station</button></div></main>`;
  }
  const pick = (o) => {
    if (picked) return;
    setPicked(o);
    const ok = o === q.right;
    if (ok) setRight(right + 1);
    recordStep('trauma', q.step, ok);
  };
  return html`<main class="quiz">
    <button class="btn quiet" onClick=${leave}><${Icon} name="back" size=${20} /> Trauma station</button>
    <p class="count">Question ${i + 1} of ${qs.length}</p>
    <h1>${q.text}</h1>
    <ul class="options">${q.options.map((o) => html`<li key=${o}><button disabled=${!!picked && o !== picked && o !== q.right}
      class=${picked ? (o === q.right ? 'right' : o === picked ? 'wrong' : '') : ''} onClick=${() => pick(o)}>${o}</button></li>`)}</ul>
    ${picked && html`<div class="after" role="status"><p><strong>${picked === q.right ? 'Right.' : `It is: ${q.right}.`}</strong> ${STEP[q.step].why}</p>
      <button class="btn primary" onClick=${() => { setPicked(null); setI(i + 1); }}>${i + 1 < qs.length ? 'Next question' : 'See the result'}</button></div>`}
  </main>`;
}

export function OrderDrills({ leave, id, go }) {
  const [round, setRound] = useState(0);
  const set = ORDER_SETS.find((s) => s.id === id);
  if (set) {
    const next = ORDER_SETS[ORDER_SETS.indexOf(set) + 1];
    return html`<main class="quiz"><button class="btn quiet" onClick=${() => go('/trauma/order')}><${Icon} name="back" size=${20} /> All sequences</button>
      <h1>${set.name}</h1><p>${set.hint}</p>
      <${Order} key=${`${id}${round}`} set=${set} doneLabel=${next ? `Next: ${next.name.toLowerCase()}` : 'Done'}
        onDone=${(m) => { recordDrill(id, m); setRound(round + 1); go(next ? `/trauma/order/${next.id}` : '/trauma/order'); }} /></main>`;
  }
  return html`<main class="quiz"><button class="btn quiet" onClick=${leave}><${Icon} name="back" size=${20} /> Trauma station</button>
    <h1>Put it in order</h1><p>Rebuild each sequence from memory. Start with the big picture.</p>
    <ul class="sets">${ORDER_SETS.map((s) => html`<li key=${s.id}><button onClick=${() => go(`/trauma/order/${s.id}`)}><strong>${s.name}</strong><span>${s.hint}</span>
      <em>${drillBest(s.id) === undefined ? plural(s.items.length, 'item') : drillBest(s.id) === 0 ? 'Perfect' : `Best: ${plural(drillBest(s.id), 'wrong pick')}`}</em></button></li>`)}</ul></main>`;
}
