// The verbal report, built line by line from what you found.
import { useMemo, useState } from '../../vendor/preact-htm.js';
import { html, sayWords } from './common.js';
import { shuffle } from '../engine.js';

export function Handoff({ run, onDone }) {
  const parts = run.sc.report;
  const exam = run.mode === 'exam';
  const options = useMemo(() => parts.map((p, i) => shuffle([p.right, ...p.wrong], run.seed + i * 31)), [run]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState([]);
  const [bad, setBad] = useState([]);
  const [misses, setMisses] = useState(0);
  const p = parts[i];
  const pick = (o) => {
    if (!exam && o !== p.right) { setBad([...bad, o]); setMisses(misses + 1); return; }
    sayWords(o);
    setPicked([...picked, o]);
    setBad([]);
    setI(i + 1);
  };
  const done = picked.length > 0 && html`<div class="said">${picked.map((t) => html`<p key=${t}>${t}</p>`)}</div>`;
  if (!p) {
    const wrong = parts.filter((x, k) => picked[k] !== x.right).map((x) => x.part);
    return html`<div class="handoff">${done}
      <p>Say it out loud, start to finish, as if the crew were in front of you.</p>
      <button class="btn primary" onClick=${() => onDone({ wrong, misses, text: picked.join(' ') })}>I gave my report</button></div>`;
  }
  return html`<div class="handoff">${done}
    <h3>${p.part}</h3>
    <ul class="options">${options[i].map((o) => html`<li key=${o}><button class=${bad.includes(o) ? 'wrong' : ''} disabled=${bad.includes(o)} onClick=${() => pick(o)}>${o}</button></li>`)}</ul>
    <p class="aside" role="status">${bad.length ? 'That does not match this patient. Try again.' : `Part ${i + 1} of ${parts.length}. Pick the accurate line.`}</p></div>`;
}
