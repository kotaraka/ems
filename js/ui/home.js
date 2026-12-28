import { running } from '../version.js';
import { useEffect, useState } from '../../vendor/preact-htm.js';
import { html, Modal } from './common.js';
import { manikinSvg } from '../art/body.js';
import { STATIONS } from '../stations/index.js';
import { runs, openOf, touched, resetStation } from '../store.js';

const all = Object.values(STATIONS);
const CORE = ['cardiac', 'bvm', 'trauma', 'medical'].map((id) => STATIONS[id]); // left to right, top to bottom
const RANDOM = all.filter((s) => s.META.random);

function Open({ st: { META } }) {
  const { id } = META;
  const [asking, setAsking] = useState(false);
  const exams = runs(id, 'exam');
  const open = openOf(id);
  const been = touched(id);
  const fresh = () => { resetStation(id); location.hash = `#/${id}`; };
  return html`<article class="open">
    <h2><a href=${`#/${id}`}>${META.name}</a></h2><p>${META.blurb}</p>
    <p class="small">${META.total} points, ${META.pass} to pass, ${META.limit / 60} minutes.${exams.length > 0 ? ` Exams passed: ${exams.filter((r) => r.pass).length} of ${exams.length}.` : ''}</p>
    ${open && html`<p class="small left">You left ${open.mode === 'learn' ? 'Learn' : 'Practice'} at ${open.points} of ${META.total} points.</p>`}
    <div class="go">${been && html`<a class="btn primary" href=${`#/${id}${open ? '/continue' : ''}`} aria-label=${`Continue ${META.name}`}>Continue</a>`}
      <button class=${`btn ${been ? '' : 'primary'}`} aria-label=${`Start ${META.name}`} onClick=${() => (been ? setAsking(true) : fresh())}>Start</button></div>
    ${asking && html`<${Modal} title="Start from the beginning?" close=${() => setAsking(false)}>
      <p>This clears your progress in ${META.name}${open ? ', including the run you left halfway' : ''}. The other stations keep theirs.</p>
      <div class="row"><button class="btn primary" onClick=${fresh}>Start from the beginning</button><button class="btn" onClick=${() => setAsking(false)}>Keep my progress</button></div></${Modal}>`}</article>`;
}

const VERSION = '0.5';
// The commit this tab is running, not the newest one published. A local copy shows the version alone.
function Credits() {
  const [commit, setCommit] = useState('');
  useEffect(() => {
    running.then(setCommit);
  }, []);
  return html`<div class="credits"><p>Special Thanks to Brookfield, CT EMS</p>
    <p>Free software under the <a href="https://github.com/kotaraka/ems/blob/main/LICENSE">GNU GPL v3</a>, provided as is, without warranty.</p>
    <p>Version ${VERSION}${commit && ` (${commit})`}</p>
    <p>December 2026 \u00a9 Kotarak</p></div>`;
}

export function Home() {
  return html`<main class="home">
    <header><h1>EMS Skills Trainer <span class="by">by Kotarak (BETA)</span></h1>
      <p class="lede">Rehearse the Connecticut EMT psychomotor exam, one station at a time.</p></header>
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
