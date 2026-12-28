import { html } from './common.js';
import { manikinSvg } from '../art/body.js';
import { STATIONS } from '../stations/index.js';
import { runs } from '../store.js';

// Points and passing marks from the CT 2020 skill sheets.
const SOON = [
  { name: 'Bag-valve mask ventilation', pts: 16, pass: 12 },
  { name: 'Cardiac arrest and AED', pts: 17, pass: 13 },
];
const RANDOM = [
  { name: 'Bleeding control and shock', pts: 7, pass: 5 },
  { name: 'Long bone immobilization', pts: 10, pass: 8 },
  { name: 'Joint immobilization', pts: 9, pass: 7 },
];
const Row = ({ s }) => html`<li class="soon"><strong>${s.name}</strong><span>${s.pts} points, ${s.pass} to pass</span><em>Coming next</em></li>`;

function Open({ st: { META } }) {
  const all = runs(META.id);
  const exams = all.filter((r) => r.mode === 'exam');
  return html`<a class="open" href=${`#/${META.id}`}>
    <h2>${META.name}</h2><p>${META.blurb}</p>
    <p class="small">${META.total} points, ${META.pass} to pass, ${META.limit / 60} minutes.${exams.length > 0 ? ` Exams passed: ${exams.filter((r) => r.pass).length} of ${exams.length}.` : ''}</p>
    <span class="btn primary">${all.length ? 'Continue' : 'Start'}</span></a>`;
}

export function Home() {
  return html`<main class="home">
    <header><h1>EMS Skills Trainer</h1>
      <p class="lede">Rehearse the Connecticut EMT psychomotor exam, one station at a time, until the steps come without thinking.</p></header>
    <div class="cols">
      <section class="feature" aria-label="Ready to train">
        <svg class="manikin" viewBox="0 0 420 880" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: manikinSvg() }}></svg>
        <div class="opens">${Object.values(STATIONS).map((st) => html`<${Open} key=${st.META.id} st=${st} />`)}</div>
      </section>
      <div class="rest"><h2>Also on exam day</h2><ul>${SOON.map((s) => html`<${Row} key=${s.name} s=${s} />`)}</ul>
        <h2>One of these, picked that day</h2><ul>${RANDOM.map((s) => html`<${Row} key=${s.name} s=${s} />`)}</ul></div>
    </div>
    <footer><p>A study aid built on the Connecticut OEMS 2020 skill sheets. Not affiliated with the state. It trains the sequence, the decisions and the words. Practice the hands-on part with a partner and real equipment, and follow your instructor and local protocols.</p></footer>
  </main>`;
}
