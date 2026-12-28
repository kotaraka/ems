// Runs one attempt at a station. No DOM in here, so it can be tested in Node.
//
// mode 'learn'    wrong picks are explained, nothing is held against you
// mode 'practice' same rules, and every first miss is recorded for review
// mode 'exam'     nothing is blocked or corrected; the sheet is scored at the end

import {
  META, STEPS, STEP, ACTIONS, ACTION, ACCEPT, SEQUENCE, CRITICALS, TARGETS,
} from './stations/trauma.js';
import { SCENARIO } from './stations/trauma-scenarios.js';

const AFTER_ABC = new Set(['history', 'secondary']);

export class Run {
  constructor(scenarioId, mode, seed = Math.floor(Math.random() * 1e9)) {
    this.sc = SCENARIO[scenarioId];
    this.mode = mode;
    this.seed = seed;
    this.view = 'scene'; // scene | patient | back
    this.clock = 0; // seconds of exam time
    this.finished = false;
    this.acted = new Map(); // action id -> clock when first done
    this.earned = new Map(); // step id -> clock when earned
    this.missed = new Set(); // steps with at least one miss before they were earned
    this.hinted = new Set();
    this.missCount = 0; // misses since the last correct action
    this.crits = new Map(); // code -> note
    this.notes = []; // order remarks for the debrief
    this.log = [];
  }

  // ---- lookups ----
  accept(stepId) {
    return this.sc.accept?.[stepId] ?? ACCEPT[stepId];
  }

  canonical(actionId) {
    return ACTION[actionId].same ?? actionId;
  }

  done(actionId) {
    return this.acted.has(this.canonical(actionId));
  }

  reply(actionId) {
    const a = ACTION[actionId];
    return this.sc.reply?.[actionId] ?? this.sc.reply?.[a.same] ?? a.reply ?? (a.same && ACTION[a.same].reply) ?? 'Noted.';
  }

  say(actionId) {
    const a = ACTION[actionId];
    return this.sc.say?.[actionId] ?? this.sc.say?.[a.same] ?? a.say ?? (a.same && ACTION[a.same].say) ?? '';
  }

  // Steps this action can count toward, whether or not they are due yet.
  stepsFor(actionId) {
    const id = this.canonical(actionId);
    const out = [];
    for (const g of SEQUENCE) {
      for (const s of g.steps) {
        if (this.accept(s).some((alt) => alt.includes(id))) out.push(s);
      }
    }
    return out;
  }

  infoStep(actionId) {
    return this.sc.info?.[this.canonical(actionId)];
  }

  isEarned(stepId) {
    return this.earned.has(stepId);
  }

  // The first unfinished group in the sequence.
  current() {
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
    // Some injuries jump the line: seal a chest wound before oxygen, stop
    // spurting blood as soon as you know about it.
    const rush = this.sc.rush && this.isEarned(this.sc.rush.after) && !this.isEarned(this.sc.rush.step);
    const step = rush ? this.sc.rush.step : cur.open[0];
    const alts = this.accept(step);
    const started = alts.find((alt) => alt.some((a) => this.acted.has(a))) ?? alts[0];
    const id = started.find((a) => !this.acted.has(a)) ?? started[0];
    return { step, action: ACTION[id] };
  }

  targetsInView() {
    const v = this.view;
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
    const list = ACTIONS.filter((a) => a.target === target
      && (scene ? a.in !== 'patient' && a.in !== 'back' : a.in !== 'scene'));
    // The PPE choice needs its wrong neighbor only at the scene.
    return shuffle(list, this.seed + hash(target));
  }

  // ---- acting ----
  do(actionId) {
    if (this.finished) return null;
    const res = this.mode === 'exam' ? this.#exam(actionId) : this.#coach(actionId);
    this.log.push({ at: this.clock, action: actionId, ...res });
    if (this.mode === 'exam' && this.clock >= META.limit) this.finish('time');
    return res;
  }

  tick(seconds) {
    if (this.finished) return;
    this.clock += seconds;
    if (this.mode === 'exam' && this.clock >= META.limit) {
      this.clock = META.limit;
      this.finish('time');
    }
  }

  // Marks the action done, earns whatever it completes, applies side effects.
  #apply(actionId) {
    const a = ACTION[actionId];
    const id = this.canonical(actionId);
    this.clock += this.mode === 'exam' ? a.cost : 0;
    if (!this.acted.has(id)) this.acted.set(id, this.clock);
    const got = [];
    for (const s of this.stepsFor(actionId)) {
      if (this.isEarned(s)) continue;
      if (this.accept(s).some((alt) => alt.every((x) => this.acted.has(x)))) {
        this.earned.set(s, this.clock);
        got.push(s);
      }
    }
    if (id === 'approach') this.view = 'patient';
    if (id === 'roll') this.view = 'back';
    return got.filter((s) => !s.startsWith('@'));
  }

  #why(actionId) {
    const a = ACTION[actionId];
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

  #coach(actionId) {
    const a = ACTION[actionId];
    const cur = this.current();
    const words = { say: this.say(actionId), reply: this.reply(actionId) };

    if (a.free) {
      if (this.view === 'scene') return { kind: 'wait', text: 'Go to the patient first.' };
      this.#apply(actionId);
      return { kind: 'ok', got: [], ...words };
    }
    if (this.done(actionId) && actionId !== 'roll') return { kind: 'again', ...words };
    if (!cur) return { kind: 'again', ...words };

    const useful = this.stepsFor(actionId).filter((s) => !this.isEarned(s));
    const info = this.infoStep(actionId);
    const due = (s) => cur.open.includes(s)
      || (this.sc.early?.includes(s) && this.view !== 'scene')
      || (s === 'wounds' && STEP[cur.open[0]]?.phase === 'secondary');

    if (actionId === 'collar') {
      if (this.sc.bad?.collar) return this.#miss(cur, { kind: 'wrong', text: this.sc.bad.collar.why });
      if (!this.isEarned('cspine')) {
        return { kind: 'wait', text: 'Not yet. You cannot examine a neck that is already inside a collar.' };
      }
      this.#apply(actionId);
      return { kind: 'ok', got: [], ...words };
    }

    if (useful.length && this.#notFoundYet(actionId)) {
      return this.#miss(cur, { kind: 'wrong', text: 'You have not found an injury that calls for that yet.' });
    }
    if (useful.some(due) || (info && !this.isEarned(info) && due(info))) {
      const got = this.#apply(actionId);
      this.missCount = 0;
      return { kind: 'ok', got, partial: got.length === 0 && useful.some((s) => !s.startsWith('@')), ...words };
    }
    if (useful.length || info) {
      return this.#miss(cur, { kind: 'order', text: `Right step, wrong time. ${this.#nudge(cur)}` });
    }
    const bad = this.#why(actionId);
    return this.#miss(cur, { kind: bad.crit ? 'danger' : 'wrong', text: bad.why, crit: bad.crit });
  }

  #nudge(cur) {
    return this.missCount === 0 ? cur.group.ask : cur.group.tell;
  }

  #miss(cur, res) {
    if (this.mode === 'practice') {
      for (const s of cur.open.slice(0, 1)) if (STEP[s]) this.missed.add(s);
    }
    this.missCount += 1;
    return res;
  }

  // Three levels: a question, the place, the exact action.
  hint(level) {
    const cur = this.current();
    if (!cur) return null;
    const next = this.nextAction();
    if (this.mode === 'practice' && level >= 2 && STEP[next.step]) {
      this.hinted.add(next.step);
      this.missed.add(next.step);
    }
    if (level === 1) return { text: cur.group.ask };
    if (level === 2) return { text: cur.group.tell, target: next.action.target };
    return { text: `${next.action.label}.`, target: next.action.target, action: next.action.id };
  }

  #exam(actionId) {
    const a = ACTION[actionId];
    const id = this.canonical(actionId);
    const words = { say: this.say(actionId), reply: this.reply(actionId) };

    if (this.done(actionId) && id !== 'roll') {
      this.clock += 1;
      return { kind: 'ok', got: [], ...words };
    }
    if (id === 'transport' && this.view === 'scene') {
      this.clock += a.cost;
      return { kind: 'note', text: 'The examiner asks: \u201cWhat is your patient\u2019s condition?\u201d You have not assessed anyone yet.' };
    }
    if (id === 'approach') {
      if (!this.isEarned('ppe')) this.#critical('G2', 'You reached the patient before stating PPE.');
      if (!this.isEarned('safe')) this.#critical('G3', 'You reached the patient before asking if the scene was safe.');
    }
    const useful = this.stepsFor(actionId);
    const info = this.infoStep(actionId);
    const isCollar = id === 'collar';

    if (useful.length && this.#notFoundYet(actionId)) {
      this.clock += a.cost;
      return { kind: 'note', text: 'The examiner asks: \u201cWhat are you treating?\u201d You have not found that injury yet.' };
    }
    if (useful.length || info || a.free || (isCollar && !this.sc.bad?.collar)) {
      this.#orderCheck(actionId, useful);
      const got = this.#apply(actionId);
      return { kind: 'ok', got, ...words };
    }

    // Wrong for this patient. The examiner acknowledges the order and moves on.
    this.clock += a.cost;
    const bad = this.#why(actionId);
    this.wrong = this.wrong ?? [];
    this.wrong.push({ at: this.clock, action: actionId, why: bad.why, crit: bad.crit });
    if (bad.crit === 'G12') this.#critical('G12', `${a.label}: ${bad.why}`);
    return { kind: 'note', text: 'The examiner writes something down.' };
  }

  #orderCheck(actionId, useful) {
    const phase = useful.map((s) => STEP[s]?.phase).find(Boolean);
    if (this.view === 'scene') return;
    if (phase && AFTER_ABC.has(phase) && !this.g9checked) {
      this.g9checked = true;
      const left = this.sc.first.filter((x) => !this.acted.has(x));
      if (left.length) {
        this.#critical('G9', `You started \u201c${STEP[useful[0]]?.title ?? ACTION[actionId].label}\u201d before: ${left.map((x) => lower(ACTION[x].label)).join('; ')}.`);
      }
    }
    if (this.canonical(actionId) === 'collar' && !this.isEarned('cspine')) {
      this.notes.push('The collar went on before you examined the neck.');
    }
    if (this.canonical(actionId) === 'tourniquet' && !this.acted.has('pressure')) {
      this.notes.push('You went straight to a tourniquet. Connecticut\u2019s bleeding sheet expects direct pressure first.');
    }
  }

  #critical(code, note) {
    if (!this.crits.has(code)) this.crits.set(code, note);
  }

  finish(reason = 'done') {
    if (this.finished) return;
    this.finished = true;
    this.endReason = reason;
    if (this.mode === 'exam') this.#score();
  }

  #score() {
    const has = (s) => this.isEarned(s);
    const did = (x) => this.acted.has(x);
    if (!has('transport')) this.#critical('G1', 'Transport was never called.');
    if (!has('ppe')) this.#critical('G2', 'You never stated PPE.');
    if (!has('safe')) this.#critical('G3', 'You never asked if the scene was safe.');
    if (this.sc.spineReq && !did('spinehold')) this.#critical('G4', 'This mechanism calls for holding the head and neck.');
    if (!has('oxygen')) this.#critical('G5', 'The patient never got the oxygen this condition needs.');
    if (!has('breathing') || !has('ventilation')) {
      this.#critical('G6', !has('breathing') ? 'You never assessed breathing.' : 'You never made sure the breaths were adequate.');
    }
    const left = this.sc.must.filter((x) => !did(x));
    if (left.length) this.#critical('G7', `Never done: ${left.map((x) => lower(ACTION[x].label)).join('; ')}.`);
    if (!has('transport')) this.#critical('G8', 'You never set the priority.');
    if (this.points() < META.pass) this.#critical('G13', `You earned ${this.points()} points.`);
  }

  points() {
    return STEPS.filter((s) => this.isEarned(s.id)).length;
  }

  // Everything the debrief shows.
  report() {
    const lines = STEPS.map((s) => ({
      ...s, n: STEP[s.id].n, ok: this.isEarned(s.id), at: this.earned.get(s.id), missed: this.missed.has(s.id),
    }));
    const crits = [...this.crits].sort((a, b) => +a[0].slice(1) - +b[0].slice(1))
      .map(([code, note]) => ({ code, text: CRITICALS[code], note }));
    return {
      scenario: this.sc.id,
      mode: this.mode,
      points: this.points(),
      total: META.total,
      pass: this.points() >= META.pass && crits.length === 0,
      crits,
      lines,
      late: this.#outOfOrder(),
      notes: [...new Set(this.notes)],
      wrong: this.wrong ?? [],
      transportAt: this.earned.get('transport'),
      time: this.clock,
      endReason: this.endReason,
      firstTry: STEPS.filter((s) => this.isEarned(s.id) && !this.missed.has(s.id)).length,
    };
  }

  // Steps done after something that belongs to a later group.
  #outOfOrder() {
    const order = [...this.earned.keys()];
    const groupOf = (s) => SEQUENCE.findIndex((g) => g.steps.includes(s));
    const out = [];
    let max = -1;
    let maxStep = null;
    for (const s of order) {
      const g = groupOf(s);
      if (g < max && STEP[s] && STEP[maxStep] && !(this.sc.early?.includes(maxStep))) {
        out.push({ step: s, after: maxStep });
      }
      if (g > max && !(this.sc.early?.includes(s)) && s !== 'wounds') { max = g; maxStep = s; }
    }
    return out;
  }
}

const lower = (s) => s.charAt(0).toLowerCase() + s.slice(1);

export function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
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
