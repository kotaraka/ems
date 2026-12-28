import { useEffect, useState } from '../../vendor/preact-htm.js';
import { html } from './common.js';
import { manikinSvg } from '../art/body.js';
import { STATIONS } from '../stations/index.js';
import { runs } from '../store.js';

const all = Object.values(STATIONS);
const CORE = all.filter((s) => !s.META.random);
const RANDOM = all.filter((s) => s.META.random);

function Open({ st: { META } }) {
  const mine = runs(META.id);
  const exams = mine.filter((r) => r.mode === 'exam');
  return html`<a class="open" href=${`#/${META.id}`}>
    <h2>${META.name}</h2><p>${META.blurb}</p>
    <p class="small">${META.total} points, ${META.pass} to pass, ${META.limit / 60} minutes.${exams.length > 0 ? ` Exams passed: ${exams.filter((r) => r.pass).length} of ${exams.length}.` : ''}</p>
    <span class="btn primary">${mine.length ? 'Continue' : 'Start'}</span></a>`;
}

const VERSION = '0.5';
// GitHub Pages writes the published commit into version.txt. A local copy has
// only the template there, so it shows the version alone.
function Credits() {
  const [commit, setCommit] = useState('');
  useEffect(() => {
    fetch('version.txt').then((r) => r.text()).then((t) => setCommit(t.trim().match(/^[0-9a-f]{7}$/)?.[0] ?? '')).catch(() => {});
  }, []);
  return html`<div class="credits"><p>Version ${VERSION}${commit && ` (${commit})`}</p>
    <p>Special Thanks to Brookfield, CT EMS</p>
    <p>Free software under the <a href="https://github.com/kotaraka/ems/blob/main/LICENSE">GNU GPL v3</a>, provided as is, without warranty.</p>
    <p>December 2026 \u00a9 Kotarak</p></div>`;
}

export function Home() {
  return html`<main class="home">
    <header><h1>EMS Skills Trainer</h1>
      <p class="lede">Rehearse the Connecticut EMT psychomotor exam, one station at a time, until the steps come without thinking.</p></header>
    <div class="cols">
      <section class="feature" aria-label="Ready to train">
        <svg class="manikin" viewBox="0 0 420 880" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: manikinSvg() }}></svg>
        <div class="opens">${CORE.map((st) => html`<${Open} key=${st.META.id} st=${st} />`)}</div>
      </section>
      <section class="fifth"><h2>The fifth station is one of these three, picked that day</h2>
        <div class="opens">${RANDOM.map((st) => html`<${Open} key=${st.META.id} st=${st} />`)}</div></section>
    </div>
    <footer><p>A study aid built on the Connecticut OEMS 2020 skill sheets. Not affiliated with the state. It trains the sequence, the decisions and the words. Practice the hands-on part with a partner and real equipment, and follow your instructor and local protocols.</p>
      <${Credits} /></footer>
  </main>`;
}
