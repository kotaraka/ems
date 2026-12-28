// The Trauma page: three levels, your 42 points, and short drills.
import { useState } from '../../vendor/preact-htm.js';
import { html, Icon, plural } from './common.js';
import { META, PHASES, STEPS, STEP } from '../stations/trauma.js';
import { SCENARIOS } from '../stations/trauma-scenarios.js';
import { level, isDue, runs, reset } from '../store.js';

const LEVEL = { new: 'Not tried yet', weak: 'Missed last time', learning: 'Getting there', solid: 'Solid' };

export function Station({ go }) {
  const [sc, setSc] = useState('any');
  const [sel, setSel] = useState(null);
  const [asking, setAsking] = useState(false);
  const learned = runs('trauma', 'learn').length;
  const practiced = runs('trauma', 'practice');
  const exams = runs('trauma', 'exam');
  const bestPractice = Math.max(0, ...practiced.map((r) => r.points));
  const passed = exams.filter((r) => r.pass).length;
  const next = !learned && !practiced.length ? 'learn' : bestPractice < 36 ? 'practice' : 'exam';
  const due = STEPS.filter((s) => isDue('trauma', s.id)).length;
  const weak = STEPS.filter((s) => level('trauma', s.id) === 'weak').length;
  const modes = [
    { id: 'learn', name: 'Learn', text: 'The next step is marked. You do it, and see the words to say.', stat: learned ? `Walked ${learned === 1 ? 'once' : `${learned} times`}` : '' },
    { id: 'practice', name: 'Practice', text: 'You decide what comes next. Mistakes are corrected on the spot.', stat: practiced.length ? `Best: ${bestPractice} of ${META.total} on the first try` : '' },
    { id: 'exam', name: 'Exam', text: 'No help, 10 minutes, scored on the state sheet.', stat: exams.length ? `Passed ${passed} of ${exams.length}` : '' },
  ];
  return html`<main class="station">
    <a class="btn quiet" href="#/"><${Icon} name="back" size=${20} /> All stations</a>
    <h1>Trauma assessment</h1>
    <p class="lede"><strong>To pass:</strong> earn at least ${META.pass} of ${META.total} points and call for transport within 10 minutes. Some mistakes fail you at once, whatever your score, such as skipping PPE or missing a life threat.</p>
    <div class="cols">
      <section class="levels" aria-label="Choose how to work">
        <ol>${modes.map((m) => html`<li key=${m.id}><button class=${`level ${m.id === next ? 'next' : ''}`} onClick=${() => go(`/trauma/${m.id}/${sc}`)}>
          <strong>${m.name}</strong><span>${m.text}</span>${m.stat && html`<em>${m.stat}</em>`}</button></li>`)}</ol>
        <label class="pick">Scenario
          <select value=${sc} onChange=${(e) => setSc(e.target.value)}><option value="any">Surprise me</option>
            ${SCENARIOS.map((s) => html`<option key=${s.id} value=${s.id}>${s.name}</option>`)}</select></label>
      </section>
      <section class="board"><h2>Your 42 points</h2>
        <div class="grid">${PHASES.map((p) => html`<div key=${p.id} class="grp" style=${`--n:${STEPS.filter((s) => s.phase === p.id).length}`}><h3>${p.short}</h3><div class="cells">
          ${STEPS.filter((s) => s.phase === p.id).map((s) => html`<button key=${s.id} class=${`cell ${level('trauma', s.id)} ${sel === s.id ? 'on' : ''}`}
            aria-label=${`${STEP[s.id].n}. ${s.title}. ${LEVEL[level('trauma', s.id)]}`} onClick=${() => setSel(sel === s.id ? null : s.id)}>${STEP[s.id].n}</button>`)}</div></div>`)}</div>
        ${sel ? html`<p class="cellinfo"><strong>${STEP[sel].n}. ${STEP[sel].title}.</strong> ${STEP[sel].why}</p>`
    : html`<p class="key">${['new', 'weak', 'learning', 'solid'].map((k) => html`<span key=${k}><i class=${`cell ${k}`}></i>${LEVEL[k]}</span>`)}</p>`}
        <ul class="drills">
          <li><button onClick=${() => go('/trauma/review')}><strong>Quick review</strong><span>${due ? `${plural(due, 'step')} due today` : weak ? `${plural(weak, 'step')} to fix` : 'Ten questions, weakest steps first'}</span></button></li>
          <li><button onClick=${() => go('/trauma/order')}><strong>Put it in order</strong><span>Rebuild each sequence from memory</span></button></li>
        </ul>
        ${(practiced.length > 0 || exams.length > 0 || learned > 0) && (asking
    ? html`<p class="small">Erase all progress on this device? <button class="link" onClick=${() => { reset(); setAsking(false); }}>Erase</button> <button class="link" onClick=${() => setAsking(false)}>Keep it</button></p>`
    : html`<p class="small"><button class="link" onClick=${() => setAsking(true)}>Start over</button></p>`)}
      </section>
    </div>
  </main>`;
}
