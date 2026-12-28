// Tap the steps back into order. Used inside Learn and as its own drill.
import { useMemo, useState } from '../../vendor/preact-htm.js';
import { html, plural } from './common.js';
import { shuffle } from '../engine.js';

export function Order({ set, onDone, onSkip, doneLabel = 'Continue' }) {
  const [seed] = useState(() => Math.floor(Math.random() * 1e9));
  const tiles = useMemo(() => shuffle(set.items, seed), [set, seed]);
  const [n, setN] = useState(0);
  const [bad, setBad] = useState(null);
  const [misses, setMisses] = useState(0);
  const over = n === set.items.length;
  const pick = (t) => {
    if (t === set.items[n]) { setN(n + 1); setBad(null); } else { setBad(t); setMisses(misses + 1); }
  };
  return html`<div class="order">
    <ol class="order-list">
      ${set.items.map((t, i) => html`<li key=${t} class=${i < n ? 'in' : i === n ? 'next' : ''}>${i < n ? t : ''}</li>`)}
    </ol>
    ${over
    ? html`<div class="order-end"><p><strong>${misses === 0 ? 'Perfect order.' : `In order, with ${plural(misses, 'wrong pick')}.`}</strong></p>
        <button class="btn primary" onClick=${() => onDone(misses)}>${doneLabel}</button></div>`
    : html`<div class="order-pick">
        <p class="order-note" role="status">${bad ? html`<strong>${bad}</strong> does not come next.` : n === 0 ? 'What comes first?' : 'What comes next?'}</p>
        <div class="tiles">
          ${tiles.filter((t) => !set.items.slice(0, n).includes(t)).map((t) => html`<button key=${t} class=${`tile ${bad === t ? 'bad' : ''}`} onClick=${() => pick(t)}>${t}</button>`)}
        </div>
        ${onSkip && html`<button class="btn quiet" onClick=${onSkip}>Skip this</button>`}
      </div>`}
  </div>`;
}
