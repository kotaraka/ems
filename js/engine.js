// Runs one attempt at a station. No DOM in here, so it can be tested in Node.
//
// mode 'learn'    wrong picks are explained, nothing is held against you
// mode 'practice' same rules, and every first miss is recorded for review
// mode 'exam'     nothing is blocked or corrected; the sheet is scored at the end
//
// Everything that differs between stations lives in js/stations/.
// Hands-on skills are judged in js/grade.js.

import { GRADE } from './grade.js';

export class Run {
  constructor(station, scenarioId, mode, seed = Math.floor(Math.random() * 1e9)) {
    this.sc = station.SCENARIO[scenarioId];
    this.st = fitted(station, this.sc);
    this.mode = mode;
    this.seed = seed;
    this.view = 'scene'; // scene | patient | back
    this.clock = 0; // seconds of exam time
    this.finished = false;
    this.acted = new Map(); // action id -> clock when first done
    this.tried = new Map(); // measurements reported, right or wrong
    this.earned = new Map(); // step id -> clock when earned
    this.by = new Map(); // pool step id -> action that earned it
    this.flawed = new Set(); // hands-on skills done, but done wrong
    this.voided = new Set(); // one-shot answers already given wrong
    this.missed = new Set(); // steps with at least one miss before they were earned
    this.missCount = 0; // misses since the last correct action
    this.crits = new Map(); // code -> note
    this.notes = []; // order remarks for the debrief
    this.wrong = [];
    this.log = [];
    this.actual = healthyVitals(seed);
    this.windowsSeen = new Set(); // time limits already judged
    this.warn = null; // shown with the next answer
    this.calls = []; // everything asked of this run, so it can be picked up later
  }

  // ---- lookups ----
  accept(stepId) {
    return this.sc.accept?.[stepId] ?? this.st.ACCEPT[stepId];
  }

  // A pool is a set of steps earned by any of a list of actions, one point each
  // (the five focused-exam points on the medical sheet, for example).
  poolOf(stepId) {
    return Object.keys(this.st.POOLS ?? {}).find((p) => this.st.POOLS[p].includes(stepId));
  }

  canonical(actionId) {
    return this.st.ACTION[actionId].same ?? actionId;
  }

  done(actionId) {
    const { chain } = this.st.ACTION[actionId];
    if (chain) return chain.every((c) => this.done(c));
    const id = this.canonical(actionId);
    return this.acted.has(id) || this.tried.has(id);
  }

  reply(actionId) {
    const { ACTION } = this.st;
    const a = ACTION[actionId];
    return this.sc.reply?.[actionId] ?? this.sc.reply?.[a.same] ?? a.reply ?? (a.same && ACTION[a.same].reply) ?? 'Noted.';
  }

  say(actionId) {
    const { ACTION } = this.st;
    const a = ACTION[actionId];
    return this.sc.say?.[actionId] ?? this.sc.say?.[a.same] ?? a.say ?? (a.same && ACTION[a.same].say) ?? '';
  }

  // Who answers: the examiner, the patient, or a relative.
  who(actionId) {
    const a = this.st.ACTION[actionId];
    if (a.voice) return a.voice;
    if (!a.asks) return 'Examiner';
    return (a.asks === 'history' && this.sc.speaker) || 'Patient';
  }

  title(stepId) {
    const by = this.by.get(stepId);
    return by ? this.st.ACTION[by].done ?? this.st.ACTION[by].label : this.st.STEP[stepId].title;
  }

  groupOf(stepId) {
    return this.st.SEQUENCE.findIndex((g) => g.steps.includes(stepId));
  }

  // Entries like 'nc|nrb' mean either one will do.
  #left(list) {
    return list.filter((x) => !x.split('|').some((y) => this.acted.has(y)));
  }

  #names(list) {
    return list.map((x) => lower(this.st.ACTION[x.split('|')[0]].label)).join('; ');
  }

  // Steps this action can count toward, whether or not they are due yet.
  stepsFor(actionId) {
    const id = this.canonical(actionId);
    const out = [];
    for (const [pool, steps] of Object.entries(this.st.POOLS ?? {})) {
      if (this.sc.pools[pool].includes(id) && !this.acted.has(id)) {
        const open = steps.find((s) => !this.isEarned(s));
        if (open) out.push(open);
      }
    }
    for (const g of this.st.SEQUENCE) {
      for (const s of g.steps) {
        if (!this.poolOf(s) && this.accept(s).some((alt) => alt.includes(id))) out.push(s);
      }
    }
    return out;
  }

  infoStep(actionId) {
    const id = this.canonical(actionId);
    return this.sc.info?.[id] ?? this.st.INFO?.[id];
  }

  isEarned(stepId) {
    return this.earned.has(stepId);
  }

  // The first unfinished group in the sequence.
  current() {
    const { SEQUENCE } = this.st;
    for (let i = 0; i < SEQUENCE.length; i += 1) {
      const open = SEQUENCE[i].steps.filter((s) => !this.isEarned(s));
      if (open.length) return { index: i, group: SEQUENCE[i], open };
    }
    return null;
  }

  // The one action Learn points at.
  nextAction() {
    const cur = this.current();
    if (!cur) return null;
    // Some care jumps the line: seal a chest wound before oxygen, stop
    // spurting blood or give epinephrine as soon as you know.
    const rush = this.sc.rush && this.isEarned(this.sc.rush.after) && !this.isEarned(this.sc.rush.step);
    const step = rush ? this.sc.rush.step : cur.open[0];
    const pool = this.poolOf(step);
    if (pool) return { step, action: this.st.ACTION[this.sc.pools[pool].find((a) => !this.acted.has(a))] };
    const alts = this.accept(step);
    const started = alts.find((alt) => alt.some((a) => this.acted.has(a))) ?? alts[0];
    const id = started.find((a) => !this.acted.has(a)) ?? started[0];
    return { step, action: this.st.ACTION[this.st.ACTION[id].of ?? id] };
  }

  targetsInView() {
    const v = this.view;
    const { TARGETS } = this.st;
    return Object.keys(TARGETS).filter((t) => {
      const w = TARGETS[t].view;
      if (v === 'scene') return w === 'scene' || w === 'both';
      if (v === 'patient') return w === 'patient' || w === 'both';
      return w === 'back' || w === 'both' || t === 'look' || t === 'talk';
    });
  }

  // Shuffled once per run, so position in the list is never a clue.
  actionsFor(target) {
    const scene = this.view === 'scene';
    const list = this.st.ACTIONS.filter((a) => a.target === target && !a.of && (!a.seen || this.acted.has(a.seen))
      && (scene ? a.in !== 'patient' && a.in !== 'back' : a.in !== 'scene'));
    return shuffle(list, this.seed + hash(target));
  }

  // ---- acting ----
  // input carries a reading { value } / { sys, dia } / { skip } or report answers.
  do(actionId, input) {
    if (this.finished) return null;
    this.calls.push([actionId, input ?? null, Math.round(this.clock * 10) / 10]);
    return this.#do(actionId, input);
  }

  // Does the current step for you, however many actions it takes, and moves on.
  // Practice counts it as missed. Returns the last action and its answer.
  skip() {
    const first = this.mode === 'exam' ? null : this.nextAction();
    if (!first) return null;
    if (this.mode === 'practice' && this.st.STEP[first.step]) this.missed.add(first.step);
    let last = null;
    for (let next = first; next?.step === first.step; next = this.nextAction()) {
      const res = this.do(next.action.id, { skip: true });
      last = { id: next.action.id, ...res };
      if (res?.kind !== 'ok') break;
    }
    return last;
  }

  // What it takes to come back to this exact point.
  snapshot() {
    return { sc: this.sc.id, mode: this.mode, seed: this.seed, calls: this.calls, clock: this.clock, view: this.view, missed: [...this.missed], points: this.points() };
  }

  // Does it all again, silently. Null if the station has changed since and the
  // result is not the same.
  static resume(station, snap) {
    try {
      const run = new Run(station, snap.sc, snap.mode, snap.seed);
      let last = null;
      for (const [id, input, clock] of snap.calls) {
        run.clock = clock;
        const res = run.do(id, input ?? undefined);
        if (res && res.kind !== 'open') last = { id, ...res };
      }
      if (run.points() !== snap.points || run.finished || !run.current()) return null;
      run.clock = snap.clock;
      run.view = snap.view;
      for (const s of snap.missed) run.missed.add(s);
      return { run, last };
    } catch { return null; }
  }

  #do(actionId, input) {
    // One button can stand for two moments, such as clearing before the
    // analysis and again before the shock.
    const { chain } = this.st.ACTION[actionId];
    if (chain) return this.#do(this.#link(chain), input);
    this.#judgeWindows(actionId);
    const res = this.mode === 'exam' ? this.#exam(actionId, input) : this.#coach(actionId, input);
    if (res.kind === 'open') return res; // needs a reading, a report or a skill first
    if (this.warn) { res.warn = this.warn; this.warn = null; }
    this.log.push({ at: this.clock, action: actionId, ...res });
    if (this.mode === 'exam' && this.clock >= this.st.META.limit) this.finish('time');
    return res;
  }

  // Which moment of a chain this is. from and until tie a moment to another
  // action: the pulse check before the splint and the one after it.
  #link(chain) {
    const { ACTION } = this.st;
    const open = chain.filter((c) => (!ACTION[c].from || this.acted.has(ACTION[c].from)) && (!ACTION[c].until || !this.acted.has(ACTION[c].until)));
    return open.find((c) => !this.acted.has(c)) ?? open.at(-1) ?? chain.at(-1);
  }

  // A fair thing to try, until the step it stands in for is done.
  #soft(a) {
    return a.soft && !(a.before && this.isEarned(a.before));
  }

  tick(seconds) {
    if (this.finished) return;
    this.clock += seconds;
    if (this.mode === 'exam' && this.clock >= this.st.META.limit) {
      this.clock = this.st.META.limit;
      this.finish('time');
    }
  }

  // Time limits between two actions, such as 30 seconds from suction to breath.
  #judgeWindows(id) {
    for (const w of this.st.WINDOWS ?? []) {
      if (w.to !== id || this.acted.has(id)) continue;
      this.#judge(w, this.stepsFor(id)[0]);
    }
  }

  #judge(w, step) {
    if (this.acted.has(w.from) && !this.windowsSeen.has(w)) {
      this.windowsSeen.add(w);
      const took = Math.round(this.clock - this.acted.get(w.from));
      if (took <= w.max) return;
      const text = `${w.what} took ${took} seconds. The limit is ${w.max}.`;
      if (this.mode === 'exam') this.#critical(w.code, text);
      else {
        this.warn = text;
        if (this.st.STEP[step]) this.missed.add(step);
      }
    }
  }

  // The limit running right now, for the countdown in Practice.
  window() {
    const w = (this.st.WINDOWS ?? []).find((x) => this.acted.has(x.from) && !this.acted.has(x.to) && !this.isEarned(x.step) && !this.windowsSeen.has(x));
    return w && { label: w.label, left: w.max - (this.clock - this.acted.get(w.from)) };
  }

  // Marks the action done, earns whatever it completes, applies side effects.
  // only limits which steps may be earned (a skill can be partly right).
  #apply(actionId, only = null) {
    const a = this.st.ACTION[actionId];
    const id = this.canonical(actionId);
    const steps = this.stepsFor(actionId);
    this.clock += this.mode === 'exam' ? a.cost : 0;
    if (!this.acted.has(id)) this.acted.set(id, this.clock);
    const got = [];
    for (const s of steps) {
      if (this.isEarned(s) || (only && !only.includes(s))) continue;
      const pool = this.poolOf(s);
      if (pool || this.accept(s).some((alt) => alt.every((x) => this.acted.has(x) && !this.flawed.has(x)))) {
        this.earned.set(s, this.clock);
        if (pool) this.by.set(s, id);
        got.push(s);
      }
    }
    // Some limits run until the step is right, not until you start it.
    for (const w of this.st.WINDOWS ?? []) if (got.includes(w.step)) this.#judge(w, w.step);
    if (id === 'approach') this.view = 'patient';
    if (id === 'roll') this.view = 'back';
    return got.filter((s) => !s.startsWith('@'));
  }

  #why(actionId) {
    const a = this.st.ACTION[actionId];
    const bad = this.sc.bad?.[actionId] ?? this.sc.bad?.[this.canonical(actionId)];
    if (bad) return bad;
    if (a.no) return { why: a.no, crit: a.crit };
    return { why: 'Nothing you have found calls for that.' };
  }

  // Care only makes sense once its injury has been found.
  #notFoundYet(actionId) {
    const need = this.sc.find?.[this.canonical(actionId)];
    return need && !this.isEarned(need) && !this.acted.has(need);
  }

  // Checks that have to come before a treatment, such as a pressure before nitro.
  #unmet(actionId) {
    const id = this.canonical(actionId);
    return (this.sc.needs?.[id] ?? this.st.NEEDS?.[id] ?? []).find((n) => !this.done(n.need));
  }

  #coach(actionId, input) {
    const { ACTION, STEP, SEQUENCE, FLOAT } = this.st;
    const a = ACTION[actionId];
    const cur = this.current();
    const words = { say: input?.say ?? this.say(actionId), reply: this.#opening(a, input) + this.reply(actionId), who: this.who(actionId) };

    if (a.free) {
      if (this.view === 'scene') return { kind: 'wait', text: 'Go to the patient first.' };
      this.#apply(actionId);
      return { kind: 'ok', got: [], ...words };
    }
    if (this.acted.has(this.canonical(actionId)) && actionId !== 'roll') return { kind: 'again', ...words };
    if (!cur) return { kind: 'again', ...words };

    const useful = this.stepsFor(actionId).filter((s) => !this.isEarned(s));
    const info = this.infoStep(actionId);
    const due = (s) => cur.open.includes(s)
      || (cur.group.zone && SEQUENCE[this.groupOf(s)].zone === cur.group.zone)
      || (this.sc.early?.includes(s) && this.view !== 'scene')
      || (FLOAT?.[s] && STEP[cur.open[0]]?.phase === FLOAT[s]);

    if (a.after) {
      if (this.sc.bad?.[actionId]) return this.#miss(cur, { kind: 'wrong', text: this.sc.bad[actionId].why });
      if (!this.isEarned(a.after)) return { kind: 'wait', text: a.afterWhy };
      this.#apply(actionId);
      return { kind: 'ok', got: [], ...words };
    }

    if (useful.length && this.#notFoundYet(actionId)) {
      return this.#miss(cur, { kind: 'wrong', text: this.sc.findWhy ?? 'You have not found an injury that calls for that yet.' });
    }
    const infoDue = info && !this.isEarned(info) && (due(info) || STEP[info].phase === STEP[cur.open[0]]?.phase);
    if (useful.some(due) || infoDue) {
      const need = this.#unmet(actionId);
      if (need) {
        const code = need.code ?? (need.danger && this.st.META.codes.danger);
        return this.#miss(cur, { kind: code ? 'danger' : 'wrong', text: need.why, crit: code }, useful[0]);
      }
      if (a.measure || a.form || a.skill) {
        if (!input) return { kind: 'open', action: a };
        if (a.skill && !input.skip) {
          const g = GRADE[a.skill](input, a, this.sc);
          const open = useful.filter((s) => g.earn !== true && !g.earn.includes(s));
          if (open.length) {
            // Keep what was right, and leave the rest to do again.
            const got = [];
            for (const s of useful) if (!open.includes(s)) { this.earned.set(s, this.clock); got.push(s); }
            if (this.mode === 'practice') for (const s of open) this.missed.add(s);
            return { kind: g.crit?.length ? 'danger' : 'wrong', text: `${g.fix} Do it again.`, crit: g.crit?.[0]?.[0], got };
          }
          if (g.note) this.warn = g.note;
        }
        const bad = a.measure ? this.#reading(a, input) : null;
        if (bad) return this.#miss(cur, { kind: 'wrong', text: bad }, useful[0]);
        if (this.mode === 'practice' && (input.skip || input.misses)) for (const s of a.skill ? useful : useful.slice(0, 1)) this.missed.add(s);
      }
      const got = this.#apply(actionId);
      this.missCount = 0;
      const reported = a.measure && !input.skip ? this.#reported(a, input) : null;
      return { kind: 'ok', got, partial: got.length === 0 && useful.some((s) => !s.startsWith('@')), ...words, ...(reported && { say: reported }), ...(a.form && !input.skip && { say: input.text }) };
    }
    if (useful.length || (info && !this.isEarned(info))) {
      return this.#miss(cur, { kind: 'order', text: `Right step, wrong time. ${this.#nudge(cur)}` });
    }
    if (this.#soft(a) || info) {
      // A fair question or check that this patient does not need.
      if (cur.index < SEQUENCE.findIndex((g) => g.zone) && !info) {
        return this.#miss(cur, { kind: 'order', text: `Not yet. ${this.#nudge(cur)}` });
      }
      this.#apply(actionId);
      return { kind: 'extra', ...words };
    }
    const bad = this.#why(actionId);
    return this.#miss(cur, { kind: bad.crit ? 'danger' : 'wrong', text: bad.why, crit: bad.crit });
  }

  // Null when the reading is inside the sheet's margin.
  #reading(a, input) {
    if (input.skip) return null;
    const { sys, dia, hr, rr } = this.actual;
    if (a.measure === 'bp') {
      const ok = Math.abs(input.sys - sys) <= 10 && Math.abs(input.dia - dia) <= 10;
      return ok ? null : `You reported ${input.sys} over ${input.dia}. The examiner measured ${sys} over ${dia}. You have to be within 10 on both numbers. Take it again.`;
    }
    if (a.measure === 'hr') return Math.abs(input.value - hr) <= 10 ? null : `You reported ${input.value}. The examiner counted ${hr}. You have to be within 10. Count again.`;
    return Math.abs(input.value - rr) <= 5 ? null : `You reported ${input.value}. The examiner counted ${rr}. You have to be within 5. Count again.`;
  }

  // You measure a healthy person, then the examiner gives the scenario's numbers. Said
  // plainly, or it sounds like a correction. An exam does not tell you how you did.
  #opening(a, input) {
    if (!a.measure) return '';
    return this.mode === 'exam' || !input || input.skip || this.#reading(a, input) ? 'Thank you. ' : 'Your reading is correct. ';
  }

  #reported(a, input) {
    if (a.measure === 'bp') return `Blood pressure is ${input.sys} over ${input.dia}.`;
    return `${a.measure === 'hr' ? 'Pulse' : 'Respirations'}: ${input.value} a minute.`;
  }

  #nudge(cur) {
    return this.missCount === 0 ? cur.group.ask : cur.group.tell;
  }

  #miss(cur, res, step = cur.open[0]) {
    if (this.mode === 'practice' && this.st.STEP[step]) this.missed.add(step);
    this.missCount += 1;
    return res;
  }

  // Three levels: a question, the place, the exact action.
  hint(level) {
    const cur = this.current();
    if (!cur) return null;
    const next = this.nextAction();
    if (this.mode === 'practice' && level >= 2 && this.st.STEP[next.step]) this.missed.add(next.step);
    if (level === 1) return { text: cur.group.ask };
    if (level === 2) return { text: cur.group.tell, target: next.action.target };
    return { text: `${next.action.label}.`, target: next.action.target, action: next.action.id };
  }

  #exam(actionId, input) {
    const { ACTION, META } = this.st;
    const { codes } = META;
    const a = ACTION[actionId];
    const id = this.canonical(actionId);
    const words = { say: input?.say ?? this.say(actionId), reply: this.#opening(a, input) + this.reply(actionId), who: this.who(actionId) };

    if (this.acted.has(id) && id !== 'roll') {
      this.clock += 1;
      return { kind: 'ok', got: [], ...words };
    }
    if (id === 'transport' && this.view === 'scene') {
      this.clock += a.cost;
      return { kind: 'note', text: 'The examiner asks: \u201cWhat is your patient\u2019s condition?\u201d You have not assessed anyone yet.' };
    }
    if ((a.once && (this.isEarned(a.once) || this.voided.has(a.once))) || (a.form && this.voided.has(id))) {
      return { kind: 'note', text: 'The examiner already wrote down your answer.' };
    }
    if (id === 'approach') {
      if (!this.isEarned('ppe')) this.#critical(codes.ppe, 'You reached the patient before stating PPE.');
      if (!this.isEarned('safe')) this.#critical(codes.safe, 'You reached the patient before asking if the scene was safe.');
    }
    const useful = this.stepsFor(actionId);
    const info = this.infoStep(actionId);

    if (useful.length && this.#notFoundYet(actionId)) {
      this.clock += a.cost;
      return { kind: 'note', text: `The examiner asks: \u201cWhat are you treating?\u201d ${this.sc.findNote ?? 'You have not found that injury yet.'}` };
    }
    if (useful.length || info || a.free || this.#soft(a) || (a.after && !this.sc.bad?.[actionId])) {
      const need = this.#unmet(actionId);
      if (need?.block) return { kind: 'note', text: `The examiner says: \u201c${need.block}\u201d` };
      if ((a.measure || a.form || a.skill) && !input) return { kind: 'open', action: a };
      this.#orderCheck(a, useful);
      if (need) {
        this.wrong.push({ at: this.clock, action: actionId, why: need.why });
        this.#critical(need.code ?? (need.danger && codes.danger), `${a.label}: ${need.why}`);
      }
      if (a.skill) {
        const g = GRADE[a.skill](input, a, this.sc);
        for (const [code, note] of g.crit ?? []) this.#critical(code, note);
        if (g.fix) this.wrong.push({ at: this.clock, action: actionId, why: g.fix });
        if (g.note) this.notes.push(g.note);
        if (g.retry) {
          // You can see that it did not work, so you can do it again.
          this.clock += a.cost;
          return { kind: 'ok', got: [], ...words, reply: g.reply };
        }
        if (g.earn !== true && !g.earn.length) this.flawed.add(id);
        if (g.reply) words.reply = g.reply;
        return { kind: 'ok', got: this.#apply(actionId, g.earn === true ? null : g.earn), ...words };
      }
      if (a.measure) {
        const bad = this.#reading(a, input);
        this.tried.set(id, this.clock);
        if (bad) {
          this.clock += a.cost;
          this.wrong = this.wrong.filter((w) => w.action !== actionId);
          this.wrong.push({ at: this.clock, action: actionId, why: bad.replace(/ (Take it|Count) again\.$/, '') });
          return { kind: 'ok', got: [], ...words, say: this.#reported(a, input) };
        }
        this.wrong = this.wrong.filter((w) => w.action !== actionId);
        return { kind: 'ok', got: this.#apply(actionId), ...words, say: this.#reported(a, input) };
      }
      if (a.form && input.wrong.length > 1) {
        this.clock += a.cost;
        this.voided.add(id);
        this.wrong.push({ at: this.clock, action: actionId, why: `Wrong in your report: ${input.wrong.map(lower).join(', ')}.` });
        this.#critical(codes.report, `${input.wrong.length} parts of your report were wrong: ${input.wrong.map(lower).join(', ')}.`);
        return { kind: 'ok', got: [], ...words, say: input.text };
      }
      if (a.form && input.wrong.length) this.wrong.push({ at: this.clock, action: actionId, why: `One part of your report was wrong: ${lower(input.wrong[0])}.` });
      const got = this.#apply(actionId);
      return { kind: 'ok', got, ...words, ...(a.form && { say: input.text }) };
    }

    // Wrong for this patient. The examiner acknowledges the order and moves on.
    this.clock += a.cost;
    const bad = this.#why(actionId);
    this.wrong.push({ at: this.clock, action: actionId, why: bad.why, crit: bad.crit });
    if (a.once) this.voided.add(a.once);
    if (bad.crit && bad.crit !== codes.priority) this.#critical(bad.crit, `${a.label}: ${bad.why}`);
    return { kind: 'note', text: a.once ? 'The examiner writes down your answer.' : 'The examiner writes something down.' };
  }

  #orderCheck(a, useful) {
    const { STEP, AFTER_ABC, META } = this.st;
    if (this.view === 'scene') return;
    const phase = useful.map((s) => STEP[s]?.phase).find(Boolean);
    if (phase && AFTER_ABC.includes(phase) && !this.firstChecked) {
      this.firstChecked = true;
      const left = this.#left(this.sc.first);
      if (left.length) {
        this.#critical(META.codes.first, `You started \u201c${a.label}\u201d before: ${this.#names(left)}.`);
      }
    }
    if (a.after && !this.isEarned(a.after)) this.notes.push(a.afterNote);
    if (a.prefer && !this.acted.has(a.prefer)) this.notes.push(a.preferNote);
  }

  #critical(code, note) {
    if (code && !this.crits.has(code)) this.crits.set(code, note);
  }

  finish(reason = 'done') {
    if (this.finished) return;
    this.finished = true;
    this.endReason = reason;
    if (this.mode === 'exam') this.#score();
  }

  #score() {
    const { codes, pass } = this.st.META;
    const has = (s) => this.isEarned(s);
    const did = (x) => this.acted.has(x);
    if (!has('transport')) this.#critical(codes.late, 'Transport was never called.');
    if (!has('ppe')) this.#critical(codes.ppe, 'You never stated PPE.');
    if (!has('safe')) this.#critical(codes.safe, 'You never asked if the scene was safe.');
    if (this.sc.spineReq && !did('spinehold')) this.#critical(codes.spine, 'This mechanism calls for holding the head and neck.');
    if (!has('oxygen') && this.sc.o2Req !== false) this.#critical(codes.oxygen, 'The patient never got the oxygen this condition needs.');
    if (codes.vent && (!has('breathing') || !has('ventilation'))) {
      this.#critical(codes.vent, !has('breathing') ? 'You never assessed breathing.' : 'You never made sure the breaths were adequate.');
    }
    const left = this.#left(this.sc.must);
    if (left.length) this.#critical(codes.must, `Never done: ${this.#names(left)}.`);
    if (!has('transport')) this.#critical(codes.priority, 'You never set the priority.');
    if (codes.report && !has('report')) this.#critical(codes.report, 'You never gave a verbal report.');
    for (const [code, note] of this.st.finalCrits?.(this) ?? []) this.#critical(code, note);
    this.notes.push(...(this.st.finalNotes?.(this) ?? []));
    if (this.points() < pass) this.#critical(codes.points, `You earned ${this.points()} points.`);
  }

  points() {
    return this.st.STEPS.filter((s) => this.isEarned(s.id)).length;
  }

  // Everything the debrief shows.
  report() {
    const { STEPS, STEP, META, CRITICALS } = this.st;
    const lines = STEPS.map((s) => ({
      ...s, title: this.title(s.id), n: STEP[s.id].n, ok: this.isEarned(s.id), at: this.earned.get(s.id), missed: this.missed.has(s.id),
    }));
    const crits = [...this.crits].sort((a, b) => +a[0].slice(1) - +b[0].slice(1))
      .map(([code, note]) => ({ code, text: CRITICALS[code], note }));
    return {
      station: META.id,
      scenario: this.sc.id,
      mode: this.mode,
      points: this.points(),
      total: META.total,
      pass: this.points() >= META.pass && crits.length === 0,
      crits,
      lines,
      late: this.#outOfOrder(),
      notes: [...new Set(this.notes)],
      wrong: this.wrong.filter((w, i, all) => all.findIndex((v) => v.why === w.why) === i), // each remark once
      transportAt: this.earned.get('transport'),
      time: this.clock,
      endReason: this.endReason,
      firstTry: STEPS.filter((s) => this.isEarned(s.id) && !this.missed.has(s.id)).length,
    };
  }

  // Steps done after something that belongs to a later group.
  #outOfOrder() {
    const { SEQUENCE, STEP, FLOAT } = this.st;
    const out = [];
    let max = -1;
    let maxStep = null;
    for (const s of this.earned.keys()) {
      const g = this.groupOf(s);
      const early = this.sc.early?.includes(s);
      const sameZone = max >= 0 && SEQUENCE[g].zone && SEQUENCE[g].zone === SEQUENCE[max].zone;
      if (g < max && !sameZone && STEP[s] && STEP[maxStep]) out.push({ step: s, after: maxStep });
      if (g > max && !early && !FLOAT?.[s]) { max = g; maxStep = s; }
    }
    return out;
  }
}

// A scenario can move an action to another body part, reword it, or drop it (null).
function fitted(st, sc) {
  if (!sc.actions) return st;
  // Both moments of a chain follow their shared button.
  const shared = ({ of }) => { const { target, label } = sc.actions[of] ?? {}; return target ? { target, label } : {}; };
  const ACTIONS = st.ACTIONS.filter((a) => sc.actions[a.id] !== null).map((a) => ({ ...a, ...shared(a), ...sc.actions[a.id] }));
  return { ...st, ACTIONS, ACTION: Object.fromEntries(ACTIONS.map((a) => [a.id, a])) };
}

const lower = (s) => s.charAt(0).toLowerCase() + s.slice(1);

// The person playing the patient is healthy. These are the numbers you measure;
// the examiner then gives you the numbers that fit the scenario.
function healthyVitals(seed) {
  const pick = (salt, lo, hi, step = 1) => lo + step * (hash(`${seed}${salt}`) % (Math.floor((hi - lo) / step) + 1));
  const sys = pick('sys', 108, 136, 2);
  return { sys, dia: pick('dia', 64, Math.min(86, sys - 36), 2), hr: pick('hr', 60, 92), rr: pick('rr', 12, 20) };
}

export function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  h ^= h >>> 15;
  return Math.imul(h, 2246822507) >>> 0;
}

export function shuffle(list, seed = Math.floor(Math.random() * 1e9)) {
  let s = seed >>> 0;
  const rnd = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
