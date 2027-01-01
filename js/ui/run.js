// One attempt: briefing, the manikin, the examiner, and the skill sheet filling in.
import { useEffect, useMemo, useReducer, useRef, useState } from '../../vendor/preact-htm.js';
import { html, Icon, Modal, clock, speak, sayWords, skipWords, loadWords, hush, talking, playClips, useWide } from './common.js';
import { loadThud, thud } from './sound.js';
import { SPOKEN, openingOf } from '../clips.js';
import { Stage, Tools, toolsIn, findingsOf } from './stage.js';
import { Order } from './order.js';
import { Measure } from './measure.js';
import { Skill, TITLES } from './skills.js';
import { Handoff } from './handoff.js';
import { Debrief } from './debrief.js';
import { Run } from '../engine.js';
import { settings, setSetting, recordStep, recordRun, openOf, saveOpen, dropOpen } from '../store.js';

const MODE = {
  learn: { name: 'Learn', rules: ['The next step is always marked in yellow.', 'You still do every step yourself, and you see the words to say out loud.'] },
  practice: { name: 'Practice', rules: ['You decide what comes next. Wrong picks are corrected right away.', 'Hints are there if you are stuck. Steps you miss come back in Quick review.'] },
  exam: { name: 'Exam', rules: ['No hints and no corrections until the end.'] },
};
// Likelier exam scenarios come up more often.
function surprise(list) {
  let x = Math.random() * list.reduce((n, s) => n + (s.odds ?? 1), 0);
  return (list.find((s) => { x -= s.odds ?? 1; return x < 0; }) ?? list[0]).id;
}
const FORM = { bp: 'Blood pressure', hr: 'Pulse', rr: 'Respirations' };

// Picks up the unfinished run of a station.
export function Resume({ st, leave, go }) {
  const [snap] = useState(() => openOf(st.META.id));
  return html`<${RunScreen} st=${st} mode=${snap.mode} scenario=${snap.sc} resume=${snap} leave=${leave} go=${go} />`;
}

export function RunScreen({ st, mode, scenario, resume, leave, go }) {
  const [round, again] = useReducer((n) => n + 1, 0);
  return html`<${Attempt} key=${`${mode}-${scenario}-${round}`} st=${st} mode=${mode} scenario=${scenario} resume=${round === 0 ? resume : null} leave=${leave} go=${go} again=${again} />`;
}

function Attempt({ st, mode, scenario, resume, leave, go, again }) {
  const { META, STEPS, STEP, TARGETS } = st;
  const back = useMemo(() => (resume ? Run.resume(st, resume) : null), []);
  const run = useMemo(() => {
    if (back) return back.run;
    const id = scenario === 'any' ? surprise(st.SCENARIOS) : scenario;
    return new Run(st, id, mode);
  }, []);
  const [, redraw] = useReducer((n) => n + 1, 0);
  useEffect(() => { if (st.ACTION.shock) loadThud(); }, []);
  const { voice } = settings();
  useEffect(() => { if (voice) loadWords(st, run.sc); }, [voice]);
  const [stage, setStage] = useState(back ? 'live' : 'brief'); // brief | live | done
  const [target, setTarget] = useState(null);
  const [idle, setIdle] = useState(false);
  const [last, setLast] = useState(() => (back?.last ? { n: run.log.length, ...back.last } : null));
  const [hint, setHint] = useState(null);
  const [form, setForm] = useState(null); // a measurement or the report
  const [leaving, setLeaving] = useState(false);
  const [ending, setEnding] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [recall, setRecall] = useState(null);
  const recalled = useRef(new Set());
  const head = useRef(null);
  const list = useRef(null);
  const wide = useWide();

  const over = useRef(false);
  const finish = () => {
    if (over.current) return;
    over.current = true;
    if (mode !== 'exam') dropOpen(META.id);
    run.finish();
    hush();
    const r = run.report();
    if (mode !== 'learn') for (const l of r.lines) recordStep(META.id, l.id, mode === 'exam' ? l.ok : l.ok && !l.missed);
    recordRun({ station: META.id, mode, scenario: run.sc.id, points: mode === 'exam' ? r.points : r.firstTry, pass: r.pass, crits: r.crits.map((c) => c.code) });
    setStage('done');
    scrollTo(0, 0);
  };

  // The last answer is heard to its end, then the results come. The clock stands still.
  const closing = useRef(null);
  const finishSoon = (least) => {
    if (closing.current) return;
    const from = performance.now();
    let quietAt = null;
    closing.current = setInterval(() => {
      const n = performance.now();
      if (talking()) { quietAt = null; return; }
      quietAt ??= n;
      if (n - from < least || (voice && n - quietAt < 700)) return;
      clearInterval(closing.current);
      finish();
    }, 100);
  };
  useEffect(() => () => clearInterval(closing.current), []);

  // Leaving halfway keeps your place. An exam has no pause, so it is not kept.
  const keep = () => { if (mode !== 'exam' && !over.current && run.calls.length && run.current()) saveOpen(META.id, run.snapshot()); };
  useEffect(() => {
    addEventListener('pagehide', keep);
    return () => { removeEventListener('pagehide', keep); keep(); };
  }, []);

  // The clock runs only while you work.
  useEffect(() => {
    if (stage !== 'live' || mode === 'learn') return undefined;
    let t = performance.now();
    const id = setInterval(() => {
      const n = performance.now();
      if (!document.hidden && !closing.current) run.tick((n - t) / 1000);
      t = n;
      if (run.finished) finish(); else redraw();
    }, 500);
    return () => clearInterval(id);
  }, [stage]);
  useEffect(() => hush, []);
  useEffect(() => { head.current?.scrollTo({ top: 0 }); }, [last, hint]);
  useEffect(() => { list.current?.scrollTo({ top: 0 }); }, [target]);
  // Keep the marked action in sight in the longer lists.
  useEffect(() => { list.current?.querySelector('.action.point')?.scrollIntoView({ block: 'nearest' }); });

  if (stage === 'done') return html`<${Debrief} run=${run} leave=${leave} again=${again} go=${go} />`;
  if (stage === 'brief') {
    return html`<${Briefing} run=${run} mode=${mode} leave=${leave} start=${() => { hush(); setStage('live'); scrollTo(0, 0); }} />`;
  }

  const guide = mode === 'learn' ? run.nextAction() : null;
  const visible = (t) => run.targetsInView().includes(t);
  const point = guide ? (visible(guide.action.target) ? guide.action.target : null) : hint?.target ?? null;
  const pointAction = guide ? guide.action.id : hint?.action ?? null;

  // A body part this station does not use answers with a line, not with a list.
  const choose = (t) => { setIdle(!TARGETS[t] && t !== null); setTarget(t === target || !TARGETS[t] ? null : t); };
  const flip = () => { run.view = run.view === 'back' ? 'patient' : 'back'; setTarget(null); redraw(); };
  const skipStep = () => {
    const view = run.view;
    const res = run.skip();
    if (res) after(res.id, res, view, true);
  };
  const act = (id, input) => {
    if (id === 'roll' && run.acted.has('roll')) { flip(); return; }
    const view = run.view;
    const res = run.do(id, input);
    if (!res) return;
    // In a hands-on step you talk while you work, so the words come first.
    // Respirations are counted without announcing it. The report is spoken line by line as you pick it.
    const handsOn = (a) => (a.skill && !a.sayLast) || (a.measure && a.measure !== 'rr');
    const def = st.ACTION[id];
    const early = def.measure ? input?.skip : def.form || handsOn(def);
    if (res.kind === 'open') {
      setForm(res.action);
      const a = res.action;
      if (handsOn(a) && !quiet()) sayWords(run.say(a.id));
      return;
    }
    after(id, res, view, false, early && !!input);
  };
  // Hidden words stay hidden.
  const quiet = () => mode === 'practice' && settings().hideWords;
  const after = (id, res, view, skipped = false, said = false) => {
    setForm(null);
    keep();
    setLast({ id, n: run.log.length, ...res });
    const shocked = id === 'shock' && res.kind === 'ok';
    if (shocked) thud();
    if (res.reply && res.kind !== 'order') speak(res.reply, { patient: !['Examiner', 'AED'].includes(res.who), wait: shocked ? 500 : 0, first: said || quiet() ? '' : res.say }); else if (mode === 'exam') speak(res.text ?? '');
    if (res.kind === 'ok') setHint(null);
    if (run.view !== view || skipped) setTarget(null);
    redraw();
    if (run.finished) { finish(); return; }
    if (mode === 'exam') {
      if (META.endsWith && (run.acted.has(META.endsWith) || run.isEarned(META.endsWith))) finishSoon(2600);
      return;
    }
    if (!run.current()) { finishSoon(1400); return; }
    if (mode === 'learn' && !skipped && res.got?.length) {
      const { phase } = STEP[res.got[0]];
      const open = STEPS.some((s) => s.phase === phase && !run.isEarned(s.id));
      if (!open && st.RECALL[phase] && !recalled.current.has(phase)) {
        recalled.current.add(phase);
        setRecall(st.ORDER_SETS.find((o) => o.id === st.RECALL[phase]));
      }
    }
  };
  const askHint = () => {
    const lv = Math.min(3, (hint?.level ?? 0) + 1);
    setHint({ level: lv, ...run.hint(lv) });
    redraw();
  };

  const points = mode === 'exam' ? null : run.points();
  const props = { run, target, point, onTarget: choose, wide };
  return html`<div class=${`run mode-${mode} view-${run.view}`}>
    <header class="bar">
      <button class="barbtn" onClick=${() => (mode === 'exam' ? setLeaving(true) : leave())} aria-label="Leave"><${Icon} name="close" /></button>
      <div class="bar-title"><strong>${wide ? META.name : META.bar ?? META.short}</strong><span>${MODE[mode].name}</span></div>
      ${mode !== 'exam' && html`<button class="skipstep" onClick=${skipStep} disabled=${!run.current()}>Skip this step</button>`}
      ${points !== null && html`<p class="score"><strong>${points}</strong><span>of ${META.total}</span></p>`}
      ${mode !== 'learn' && html`<p class=${`clock ${mode === 'exam' && META.limit - run.clock < 120 ? 'low' : ''}`} aria-label="Clock">${clock(mode === 'exam' ? META.limit - run.clock : run.clock)}</p>`}
      ${SPOKEN.includes(META.id) && html`<${TraineeButton} redraw=${redraw} />`}
      <${VoiceButton} redraw=${redraw} />
      ${mode !== 'exam' && !wide && html`<button class="barbtn" onClick=${() => setSheet(true)} aria-label="Skill sheet"><${Icon} name="sheet" /></button>`}
      ${mode === 'exam' && html`<button class="btn small" onClick=${() => setEnding(true)} aria-label="I am finished"><span class="long">I am finished</span><span class="short">Finish</span></button>`}
    </header>
    ${mode !== 'exam' && html`<${PhaseStrip} run=${run} />`}
    <div class="run-body">
      ${wide && mode !== 'exam' && html`<aside class="rail"><${Sheet} run=${run} mode=${mode} /></aside>`}
      <section class="work" aria-label="Patient">
        <${Stage} ...${props} onView=${flip} />
        <${Tools} ...${props} />
      </section>
      <section class="panel" aria-label="Examiner and actions">
        <div class="panel-top" ref=${head}>
          ${guide && html`<${Coach} guide=${guide} run=${run} visible=${visible(guide.action.target)} />`}
          ${(last || !guide) && html`<${Exchange} run=${run} last=${last} mode=${mode} />`}
          ${hint && html`<p class="hintbox" role="status">${hint.text}</p>`}
        </div>
        <div class="panel-list" ref=${list}>
          <${Actions} run=${run} target=${target} idle=${idle} act=${act} pointAction=${pointAction} />
        </div>
        ${mode === 'practice' && html`<div class="panel-foot">
          <button class="btn" onClick=${askHint} disabled=${hint?.level === 3}>${hint ? 'More help' : 'Hint'}</button>
          <label class="toggle"><input type="checkbox" checked=${settings().hideWords} onChange=${(e) => { setSetting('hideWords', e.target.checked); redraw(); }} /> Hide my words</label>
        </div>`}
      </section>
    </div>
    ${form?.measure && html`<${Modal} title=${FORM[form.measure]} close=${() => setForm(null)}><${Measure} action=${form} run=${run} onDone=${(x) => act(form.id, x)} /></${Modal}>`}
    ${form?.skill && html`<${Modal} title=${TITLES[form.skill]} close=${form.skill === 'cpr' && mode !== 'exam' ? undefined : () => setForm(null)}><${Skill} key=${form.id} action=${form} run=${run} onDone=${(x) => act(form.id, x)} /></${Modal}>`}
    ${form?.form && html`<${Modal} title="Verbal report" close=${() => setForm(null)}><${Handoff} run=${run} onDone=${(x) => act(form.id, x)} /></${Modal}>`}
    ${leaving && html`<${Ask} title="Leave the exam?" text="This attempt will not be scored." yes="Leave" no="Keep going" onYes=${leave} onNo=${() => setLeaving(false)} />`}
    ${ending && html`<${Ask} title="Are you finished?" text="The examiner scores what you have done so far." yes="Score my exam" no="Keep going" onYes=${finish} onNo=${() => setEnding(false)} />`}
    ${sheet && html`<${Modal} title="Skill sheet" close=${() => setSheet(false)}>
      ${findingsOf(run).length > 0 && html`<h3>Found so far</h3><ul class="found">${findingsOf(run).map((m) => html`<li key=${m.id}><strong>${TARGETS[m.region].name}:</strong> ${m.text}</li>`)}</ul>`}
      <${Sheet} run=${run} mode=${mode} /></${Modal}>`}
    ${recall && html`<${Modal} title=${`From memory: ${recall.name === 'OPQRST' ? recall.name : recall.name.toLowerCase()}`}>
      <p>You just did these. Put them back in order.</p>
      <${Order} set=${recall} onDone=${() => setRecall(null)} onSkip=${() => setRecall(null)} doneLabel="Back to the patient" /></${Modal}>`}
  </div>`;
}

// Mutes only what the trainee says. With all voices off there is nothing to mute.
function TraineeButton({ redraw }) {
  const { voice, trainee } = settings();
  const on = trainee !== false;
  return html`<button class="barbtn" aria-pressed=${on && voice} aria-label=${on ? 'Turn your voice off' : 'Turn your voice on'} disabled=${!voice}
    title=${!voice ? 'All voices are off' : on ? 'Your voice is on' : 'Your voice is off'}
    onClick=${() => { setSetting('trainee', !on); if (on) skipWords(); redraw(); }}><${Icon} name=${on && voice ? 'me' : 'meMute'} /></button>`;
}
function VoiceButton({ redraw }) {
  const on = settings().voice;
  return html`<button class="barbtn" aria-pressed=${on} aria-label=${on ? 'Turn all voices off' : 'Turn all voices on'}
    title=${on ? 'All voices are on' : 'All voices are off'}
    onClick=${() => { setSetting('voice', !on); if (on) hush(); redraw(); }}><${Icon} name=${on ? 'sound' : 'mute'} /></button>`;
}

function Briefing({ run, mode, leave, start }) {
  const { INSTRUCTIONS, READY, META } = run.st;
  const text = [...INSTRUCTIONS, run.sc.setup, READY];
  const urls = useRef(null);
  const [reading, setReading] = useState(false);
  useEffect(() => {
    let made = [];
    let gone = false;
    Promise.all(openingOf(META.id, run.sc.id).map((n) => fetch(`audio/${n}.mp3`).then((r) => { if (!r.ok) throw new Error(n); return r.blob(); })))
      .then((bs) => { if (!gone) { made = bs.map((b) => URL.createObjectURL(b)); urls.current = made; } }).catch(() => {});
    return () => { gone = true; hush(); made.forEach((u) => URL.revokeObjectURL(u)); };
  }, []);
  // Without the recording, the voice of the device reads it.
  const device = () => { setReading(false); speak(text.join(' '), { force: true }); };
  const read = () => {
    if (reading) { hush(); setReading(false); return; }
    if (!urls.current) { device(); return; }
    setReading(true);
    playClips(urls.current, () => setReading(false), device);
  };
  return html`<main class="brief">
    <button class="btn quiet" onClick=${leave}><${Icon} name="back" size=${20} /> ${META.short} station</button>
    <h1>The examiner reads:</h1>
    <blockquote>
      ${INSTRUCTIONS.map((t) => html`<p key=${t}>${t}</p>`)}
      <p class="call">${run.sc.setup}</p>
      <p>${READY}</p>
    </blockquote>
    <div class="brief-go">
      <button class="btn primary big" onClick=${start}>${mode === 'exam' ? 'Begin and start the clock' : 'Begin'}</button>
      <button class="btn" onClick=${read}><${Icon} name=${reading ? 'mute' : 'sound'} size=${20} /> ${reading ? 'Stop reading' : 'Read it to me'}</button>
    </div>
    <div class="brief-mode"><h2>${MODE[mode].name}</h2><ul>${[...MODE[mode].rules, ...(mode === 'exam' ? [META.examRule ?? 'Every action uses a few seconds of the clock, as it would on a real patient.'] : [])].map((r) => html`<li key=${r}>${r}</li>`)}</ul></div>
  </main>`;
}

function PhaseStrip({ run }) {
  const { STEPS, STEP, PHASES, MOVES } = run.st;
  const cur = run.current()?.open[0];
  const curPhase = cur ? STEP[cur]?.phase ?? MOVES[cur] : null;
  return html`<ol class="phases">${PHASES.map((p) => {
    const all = STEPS.filter((s) => s.phase === p.id);
    const got = all.filter((s) => run.isEarned(s.id)).length;
    return html`<li key=${p.id} class=${`${p.id === curPhase ? 'now' : ''} ${got === all.length ? 'full' : ''}`} style=${`flex-grow:${Math.max(4, all.length)}`}>
      <span class="fill" style=${`width:${(100 * got) / all.length}%`}></span><span class="pname">${p.short}</span><span class="pcount">${got}/${all.length}</span></li>`;
  })}</ol>`;
}

// Earned lines are written in. In Practice the rest stay blank: that is the test.
function Sheet({ run, mode }) {
  const { STEPS, STEP, PHASES } = run.st;
  const now = useRef(null);
  const cur = run.current()?.open[0];
  useEffect(() => { now.current?.scrollIntoView({ block: 'nearest' }); }, [cur]);
  return html`<div class="sheet">${PHASES.map((p) => html`<section key=${p.id}><h3>${p.name}</h3><ol>
    ${STEPS.filter((s) => s.phase === p.id).map((s) => {
    const ok = run.isEarned(s.id);
    const show = ok || mode === 'learn';
    return html`<li key=${s.id} ref=${s.id === cur ? now : null} class=${`${ok ? 'ok' : ''} ${ok && run.missed.has(s.id) ? 'was-missed' : ''} ${s.id === cur && mode === 'learn' ? 'now' : ''}`}>
      <span class="num">${STEP[s.id].n}</span><span class="line">${show ? run.title(s.id) : html`<i class="blank" aria-label="Not done yet"></i>`}</span>
      <span class="tick">${ok && html`<${Icon} name="check" size=${18} />`}</span></li>`;
  })}</ol></section>`)}</div>`;
}

function Coach({ guide, run, visible }) {
  const s = run.st.STEP[guide.step];
  const where = run.st.TARGETS[guide.action.target].name;
  const isTool = toolsIn(run).includes(guide.action.target);
  return html`<div class="coach">
    <h2>${s ? html`<span class="num">${s.n}</span> ${s.title}` : guide.action.label}</h2>
    <p>${visible
    ? html`${isTool ? 'Open' : 'Tap'} <strong>${where === 'Patient' && !isTool ? 'the manikin' : where}</strong>, then choose <strong>${guide.action.label}</strong>`
    : 'Roll the patient back first.'}</p>
  </div>`;
}

function Exchange({ run, last, mode }) {
  const { ACTION, STEP } = run.st;
  const [shown, setShown] = useState(false);
  useEffect(() => setShown(false), [last?.n]);
  if (!last) {
    return html`<div class="exchange empty"><p>${mode === 'exam' ? 'The examiner is waiting. The clock is running.' : 'The patient is across the room. What do you do first?'}</p></div>`;
  }
  const hide = mode === 'practice' && settings().hideWords && !shown && last.kind === 'ok';
  const good = ['ok', 'again', 'extra'].includes(last.kind);
  return html`<div class=${`exchange ${last.kind}`} key=${last.n} role="status">
    ${good && last.say && html`<div class="you"><span class="who">You say</span>
      ${hide ? html`<button class="reveal" onClick=${() => setShown(true)}>Say it out loud, then tap to check</button>` : html`<p>${last.say}</p>`}</div>`}
    ${good && html`<div class="ex"><span class="who">${last.who}</span><p>${last.reply}</p></div>`}
    ${last.kind === 'ok' && mode !== 'exam' && ACTION[last.id].note && html`<p class="aside">${ACTION[last.id].note}</p>`}
    ${last.kind === 'again' && html`<p class="aside">You already have this one.</p>`}
    ${last.kind === 'extra' && html`<p class="aside">${ACTION[last.id].aside ?? run.st.EXTRA}</p>`}
    ${last.kind === 'note' && html`<div class="ex"><span class="who">${ACTION[last.id].label}</span><p>${last.text}</p></div>`}
    ${last.text && last.kind !== 'note' && html`<p class="fix">${last.text}</p>`}
    ${last.warn && html`<p class="fix">${last.warn}</p>`}
    ${last.crit && html`<p class="critline">On exam day this fails the station.</p>`}
    ${mode !== 'exam' && last.got?.map((g) => html`<div class="got" key=${g}><strong><${Icon} name="check" size=${20} /> ${run.title(g)}</strong><p>${STEP[g].why}</p></div>`)}
    ${mode !== 'exam' && last.partial && html`<p class="aside">Good start. This point needs one more action.</p>`}
  </div>`;
}

function Actions({ run, target, idle, act, pointAction }) {
  const { BAGS, TARGETS } = run.st;
  if (!target) {
    return html`<p class="prompt">${idle ? 'There is nothing to do there in this station. ' : ''}${run.view === 'scene'
      ? 'Use the tools below the manikin, or go to the patient.'
      : 'Tap a body part, or use the tools below the manikin.'}</p>`;
  }
  const list = run.actionsFor(target);
  const item = (a) => html`<li key=${a.id}><button class=${`action ${a.id === pointAction ? 'point' : ''} ${run.done(a.id) ? 'done' : ''}`} onClick=${() => act(a.id)}>
    <${Icon} name=${a.verb} size=${24} /><span>${a.label}</span>${run.done(a.id) && html`<${Icon} name="check" size=${20} />`}</button></li>`;
  const bags = [...new Set(list.map((a) => a.bag ?? ''))].sort((a, b) => BAGS.indexOf(a) - BAGS.indexOf(b));
  return html`<div class="actions"><h2>${TARGETS[target].name}</h2>
    ${bags.map((b) => html`<div key=${b}>${b && html`<h3>${b}</h3>`}<ul>${list.filter((a) => (a.bag ?? '') === b).map(item)}</ul></div>`)}
  </div>`;
}

function Ask({ title, text, yes, no, onYes, onNo }) {
  return html`<${Modal} title=${title} close=${onNo}><p>${text}</p><div class="row"><button class="btn primary" onClick=${onYes}>${yes}</button><button class="btn" onClick=${onNo}>${no}</button></div></${Modal}>`;
}
