// The skill sheet, scored, with what to do about it.
import { useState } from '../../vendor/preact-htm.js';
import { html, Icon, clock, plural } from './common.js';

export function Debrief({ run, leave, again, go }) {
  const { META, STEP, ACTION, CRITICALS, HUMAN_ONLY } = run.st;
  const r = run.report();
  const exam = r.mode === 'exam';
  const missed = r.lines.filter((l) => (exam ? !l.ok : l.missed));
  const human = HUMAN_ONLY.map((c) => CRITICALS[c].charAt(0).toLowerCase() + CRITICALS[c].slice(1));
  return html`<main class="debrief">
    <button class="btn quiet" onClick=${leave}><${Icon} name="back" size=${20} /> ${META.short} station</button>
    ${exam ? html`<${ExamHead} r=${r} st=${run.st} />` : html`<${CoachHead} r=${r} st=${run.st} />`}
    <div class="row">
      ${missed.length > 0 && r.mode !== 'learn' && html`<button class="btn primary" onClick=${() => go(`/${META.id}/review`)}>Review what I missed</button>`}
      ${r.mode === 'learn' && html`<button class="btn primary" onClick=${() => go(`/${META.id}/practice/${r.scenario}`)}>Now practice it</button>`}
      <button class="btn" onClick=${again}>Run it again</button>
    </div>

    <section class="threat"><h2>${run.sc.name}: ${run.sc.threat.charAt(0).toLowerCase() + run.sc.threat.slice(1)}</h2><p>${run.sc.lesson}</p></section>

    ${exam && html`<section><h2>Automatic fails</h2>
      ${r.crits.length === 0
    ? html`<p class="good"><${Icon} name="check" size=${22} /> None.</p>`
    : html`<ul class="crits">${r.crits.map((c) => html`<li key=${c.code}><span class="code">${c.code}</span><div><strong>${c.text}</strong><p>${c.note}</p></div></li>`)}</ul>`}
      <p class="small">The state sheet calls these critical criteria. Two of them need a person watching you, so they are not scored here: ${human.join(', and ')}.</p>
    </section>`}

    ${exam && (r.wrong.length > 0 || r.late.length > 0 || r.notes.length > 0) && html`<section><h2>What the examiner wrote down</h2><ul class="notes">
      ${r.wrong.map((w, i) => html`<li key=${`w${i}`}><strong>${ACTION[w.action].label}</strong> at ${clock(w.at)}. ${w.why}</li>`)}
      ${r.late.map((l) => html`<li key=${l.step}><strong>${STEP[l.step].title}</strong> came after \u201c${STEP[l.after].title.toLowerCase()}\u201d. It still scored, but it belongs earlier.</li>`)}
      ${r.notes.map((n) => html`<li key=${n}>${n}</li>`)}
    </ul></section>`}

    ${r.mode !== 'learn' && html`<section><h2>${exam ? 'Your sheet' : 'Your steps'}</h2><${Lines} r=${r} exam=${exam} phases=${run.st.PHASES} /></section>`}
  </main>`;
}

function ExamHead({ r, st: { META, STEP } }) {
  const n = r.crits.length;
  const why = r.pass ? `You earned ${r.points} of ${META.total} points with no automatic fails.`
    : r.points >= META.pass ? `Your ${r.points} points are enough, but you had ${plural(n, 'automatic fail')}. One is enough to fail the station.`
      : `You earned ${r.points} of ${META.total} points. You need ${META.pass}.`;
  return html`<div class=${`verdict ${r.pass ? 'pass' : 'fail'}`}>
    <h1>${r.pass ? 'Station passed' : 'Station failed'}</h1><p>${why}</p>
    <dl><div><dt>Points</dt><dd>${r.points}</dd></div>
      ${STEP.transport && html`<div><dt>Transport called</dt><dd>${r.transportAt === undefined ? 'Never' : clock(r.transportAt)}</dd></div>`}
      <div><dt>${r.endReason === 'time' ? 'Stopped at' : 'Finished at'}</dt><dd>${clock(r.time)}</dd></div></dl></div>`;
}
function CoachHead({ r, st: { META } }) {
  const learn = r.mode === 'learn';
  const all = r.firstTry === META.total;
  return html`<div class="verdict plain"><h1>${learn ? 'You walked the whole station' : all ? 'Every step right on the first try' : `${r.firstTry} of ${META.total} right on the first try`}</h1>
    <p>${learn ? `All ${META.total} points, in order. Next, do it without the yellow marks.` : all ? 'You are ready for the exam run.' : 'The steps marked below will come back in Quick review until they stick.'}</p></div>`;
}

function Lines({ r, exam, phases }) {
  const [open, setOpen] = useState(null);
  return html`<div class="lines">${phases.map((p) => {
    const ls = r.lines.filter((l) => l.phase === p.id);
    const good = ls.filter((l) => (exam ? l.ok : !l.missed)).length;
    return html`<section key=${p.id}><h3>${p.name}<span>${good} of ${ls.length}</span></h3><ol>
      ${ls.map((l) => {
    const ok = exam ? l.ok : !l.missed;
    return html`<li key=${l.id} class=${ok ? 'ok' : 'no'}><button aria-expanded=${open === l.id} onClick=${() => setOpen(open === l.id ? null : l.id)}>
        <span class="num">${l.n}</span><span class="line">${l.title}</span><span class="pt">${ok ? html`<${Icon} name="check" size=${20} />` : exam ? '0' : 'Missed'}</span></button>
        ${open === l.id && html`<p>${l.why}</p>`}</li>`;
  })}</ol></section>`;
  })}</div>`;
}
