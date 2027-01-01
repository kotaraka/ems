import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { clips, wordsOf, readingOf } from '../js/clips.js';
import { Run } from '../js/engine.js';
import { STATIONS } from '../js/stations/index.js';
import { GRADE, pace, lights, PADS, FIT, TIES, SLING, cycles } from '../js/grade.js';

const T = STATIONS.trauma;
const M = STATIONS.medical;
const B = STATIONS.bvm;
const C = STATIONS.cardiac;
const X = STATIONS.bleeding;
const L = STATIONS.longbone;
const J = STATIONS.joint;

// A CPR log: cycles of compressions at a rate, then breaths.
function cprLog({ n = 5, count = 30, rate = 110, press = 0.2, puffs = 2, puff = 1, gap = 1.2 } = {}) {
  const presses = []; const breaths = [];
  let t = 10;
  const step = 60 / rate;
  for (let c = 0; c < n; c += 1) {
    for (let i = 0; i < count; i += 1) { presses.push([t, t + press]); t += step; }
    t += gap;
    for (let i = 0; i < puffs; i += 1) { breaths.push([t, t + puff]); t += puff + 0.8; }
    t += gap - 0.8;
  }
  return { presses, breaths };
}
const bagged = (n, every, squeeze = 1) => ({ breaths: Array.from({ length: n }, (_, i) => [5 + i * every, 5 + i * every + squeeze]) });
const GOOD = {
  check: () => ({ secs: 7 }),
  assemble: () => ({ joined: 2 }),
  vacuum: () => ({ peak: 380 }),
  insertopen: () => ({ covered: false }),
  opasize: () => ({ mm: 90, need: 90 }),
  opainsert: () => ({ way: 'up', turned: 1, say: 'Tip up, then turned.' }),
  oxyset: () => ({ order: ['reg', 'valve', 'check', 'res', 'tubeR', 'tubeB', 'flow'], flow: 15 }),
  suction: () => ({ secs: 9, clear: true }),
  firstBreaths: () => bagged(2, 3),
  minute: () => bagged(11, 5.5),
  cpr: () => cprLog(),
  resume: () => cprLog({ n: 1 }),
  pads: () => ({ at: PADS.map((p) => [p.x + 8, p.y - 6]) }),
  tourniquet: (sc) => ({ y: sc.id === 'shin' ? 582 : sc.wound - 30, stopped: true }),
  splintends: (sc) => ({ top: FIT[sc.limb].ideal[0], bottom: FIT[sc.limb].ideal[1] }),
  ties: (sc) => ({ ys: TIES[sc.limb] }),
  position: (sc) => (sc.limb === 'leg' ? { ankle: 92 } : { wrist: 25, curl: 0.45 }),
  sling: () => ({ point: [312, 316], knot: [236, 152] }),
  swathe: () => ({ y: 250, under: true }),
};

// What a careful candidate would measure and report.
function inputFor(run, action) {
  const { sys, dia, hr, rr } = run.actual;
  if (action.measure === 'bp') return { sys: sys + 4, dia: dia - 4 };
  if (action.measure === 'hr') return { value: hr + 4 };
  if (action.measure === 'rr') return { value: rr - 2 };
  if (action.skill) return GOOD[action.skill](run.sc);
  if (action.form) return { wrong: [], text: 'My report.' };
  return undefined;
}
const act = (run, id) => {
  const r = run.do(id);
  return r?.kind === 'open' ? run.do(r.action.id, inputFor(run, r.action)) : r;
};

// Walks the recommended path of any station.
function walk(run, { skip = [], stopAt } = {}) {
  for (const g of run.st.SEQUENCE) {
    for (const s of g.steps) {
      if (s === stopAt) return;
      const pool = run.poolOf(s);
      const ids = pool ? [run.sc.pools[pool].filter((a) => !skip.includes(a)).find((a) => !run.acted.has(a))] : run.accept(s)[0];
      for (const a of ids) if (a && !skip.includes(a) && !run.acted.has(a)) act(run, a);
    }
  }
}

const SHAPE = {
  trauma: { scene: 6, primary: 13, transport: 1, history: 2, secondary: 19, reassess: 1 },
  medical: { scene: 6, primary: 9, transport: 1, history: 13, exam: 9, treat: 4 },
  bvm: { start: 4, clear: 5, breathe: 7 },
  cardiac: { start: 6, cpr: 6, aed: 5 },
  bleeding: { stop: 3, shock: 4 },
  longbone: { start: 3, splint: 6, after: 1 },
  joint: { start: 3, splint: 5, after: 1 },
};

for (const st of Object.values(STATIONS)) {
  const { id } = st.META;
  const { total } = st.META;
  test(`${id}: ${total} points in the printed proportions`, () => {
    assert.equal(st.STEPS.length, total);
    assert.deepEqual(Object.fromEntries(st.PHASES.map((p) => [p.id, st.STEPS.filter((s) => s.phase === p.id).length])), SHAPE[id]);
  });

  test(`${id}: the sequence covers every step once`, () => {
    const seq = st.SEQUENCE.flatMap((g) => g.steps).filter((s) => !s.startsWith('@'));
    assert.deepEqual([...seq].sort(), st.STEPS.map((s) => s.id).sort());
  });

  test(`${id}: every id points at something`, () => {
    for (const sc of st.SCENARIOS) {
      const ids = [
        ...Object.values(sc.accept ?? {}).flat(2), ...Object.values(sc.pools ?? {}).flat(), ...Object.keys(sc.info ?? {}),
        ...sc.first.flatMap((x) => x.split('|')), ...sc.must.flatMap((x) => x.split('|')), ...Object.keys(sc.needs ?? {}), ...Object.values(sc.needs ?? {}).flat().map((n) => n.need),
        ...Object.keys(sc.bad ?? {}), ...Object.keys(sc.say ?? {}), ...Object.keys(sc.reply ?? {}), ...Object.keys(sc.marks ?? {}),
      ];
      for (const x of ids) assert.ok(st.ACTION[x], `${sc.id}: ${x}`);
      for (const m of Object.values(sc.marks)) assert.ok(st.TARGETS[m.region], `${sc.id}: ${m.region}`);
      for (const s of Object.keys(sc.accept ?? {})) assert.ok(st.STEP[s], `${sc.id}: ${s}`);
    }
    for (const alts of Object.values(st.ACCEPT)) for (const x of alts.flat()) assert.ok(st.ACTION[x], x);
    for (const a of st.ACTIONS) {
      assert.ok(st.TARGETS[a.target], a.id);
      assert.ok(!a.bag || st.BAGS.includes(a.bag), `${a.id}: ${a.bag}`);
    }
    assert.equal(new Set(st.ACTIONS.map((a) => a.id)).size, st.ACTIONS.length);
    for (const x of [...Object.keys(st.NEEDS ?? {}), ...Object.values(st.NEEDS ?? {}).flat().map((n) => n.need), ...(st.WINDOWS ?? []).flatMap((w) => [w.from, w.to ?? w.step])]) assert.ok(st.ACTION[x], x);
    for (const c of [...Object.values(st.META.codes), ...(st.WINDOWS ?? []).map((w) => w.code), ...st.STEPS.map((s) => s.crit).filter(Boolean), ...st.ACTIONS.map((a) => a.crit).filter(Boolean)]) assert.ok(st.CRITICALS[c], c);
    for (const a of st.ACTIONS) for (const k of ['from', 'until', 'seen']) if (a[k]) assert.ok(st.ACTION[a[k]], `${a.id}: ${k}`);
    for (const a of st.ACTIONS) if (a.before) assert.ok(st.STEP[a.before], a.id);
    for (const sc of st.SCENARIOS) for (const x of Object.keys(sc.actions ?? {})) assert.ok(st.ACTION[x], `${sc.id}: ${x}`);
    for (const a of st.ACTIONS) { if (a.of) assert.ok(st.ACTION[a.of].chain.includes(a.id), a.id); if (a.skill) assert.ok(GRADE[a.skill], a.skill); }
    for (const p of Object.keys(st.RECALL)) assert.ok(st.ORDER_SETS.some((o) => o.id === st.RECALL[p]), p);
  });

  test(`${id}: quick review questions are well formed`, () => {
    const label = (x) => st.ACTION[x]?.label ?? x;
    for (const d of st.DECIDE) {
      assert.ok(st.STEP[d.step], d.step);
      if (d.sc) assert.ok(st.SCENARIO[d.sc], d.sc);
      assert.ok(d.text || st.SCENARIO[d.sc].reply[d.f], `${d.step}: no question`);
      const all = [d.right, ...d.wrong].map(label);
      assert.equal(new Set(all).size, all.length, `${d.step}: repeated option`);
      for (const x of [d.right, ...d.wrong]) assert.ok(st.ACTION[x] || /[ ]/.test(x), `${d.step}: ${x}`);
    }
  });

  for (const sc of st.SCENARIOS) {
    test(`${id} ${sc.id}: a clean exam scores ${total} with no automatic fails, inside the limit`, () => {
      const run = new Run(st, sc.id, 'exam', 1);
      // life-threat care that jumps the line
      walk(run, { stopAt: sc.rush?.step === 'treat' ? 'ventilation' : undefined });
      if (sc.rush?.step === 'treat') { act(run, run.accept('treat')[0][0]); walk(run); }
      run.finish();
      const r = run.report();
      assert.equal(r.points, total, JSON.stringify(r.lines.filter((l) => !l.ok).map((l) => l.id)));
      assert.deepEqual(r.crits, []);
      assert.ok(r.pass);
      assert.deepEqual(r.late, []);
      assert.deepEqual(r.wrong, []);
      assert.ok(r.time < st.META.limit / 2, `takes ${r.time}s of action time`);
    });

    for (const mode of ['learn', 'practice']) {
      test(`${id} ${sc.id}: following the ${mode} pointer finishes without a miss`, () => {
        const run = new Run(st, sc.id, mode, 2);
        let n = 0;
        while (run.current()) {
          const { action } = run.nextAction();
          const seen = run.targetsInView().includes(action.target)
            && run.actionsFor(action.target).some((a) => a.id === action.id);
          assert.ok(seen, `${action.id} is not reachable from the ${run.view} view`);
          const r = act(run, action.id);
          assert.equal(r.kind, 'ok', `${action.id}: ${r.kind} ${r.text ?? ''}`);
          assert.ok((r.reply && r.reply !== 'Noted.') || action.id === 'ppe' || action.once, `${action.id} has no reply`);
          assert.ok(r.say, `${action.id} has nothing to say`);
          n += 1;
          assert.ok(n < 100);
        }
        assert.equal(run.points(), total);
        assert.equal(run.missed.size, 0);
      });
    }

    test(`${id} ${sc.id}: every action answers in every mode without crashing`, () => {
      const stops = st.SEQUENCE.map((g) => g.steps[0]);
      for (const mode of ['learn', 'practice', 'exam']) {
        for (const stop of [...stops, undefined]) {
          for (const a of new Run(st, sc.id, mode, 3).st.ACTIONS) {
            const run = new Run(st, sc.id, mode, 3);
            walk(run, { stopAt: stop });
            const r = act(run, a.id);
            assert.ok(r.kind, a.id);
            assert.ok(r.text || r.reply, `${a.id} is silent`);
            assert.ok(!/undefined/.test(JSON.stringify(r)), a.id);
          }
        }
      }
    });
  }
}

const examWithout = (st, scenario, skip) => {
  const run = new Run(st, scenario, 'exam', 1);
  walk(run, { skip });
  run.finish();
  return run.report();
};
const codes = (r) => r.crits.map((c) => c.code);

test('trauma automatic fails', () => {
  assert.deepEqual(codes(examWithout(T, 'moto', ['ppe'])), ['G2']);
  assert.deepEqual(codes(examWithout(T, 'moto', ['safe'])), ['G3']);
  assert.deepEqual(codes(examWithout(T, 'moto', ['spinehold'])), ['G4']);
  assert.deepEqual(codes(examWithout(T, 'moto', ['transport'])), ['G1', 'G8']);
  assert.deepEqual(codes(examWithout(T, 'moto', ['seal'])), ['G7', 'G9']);
  assert.deepEqual(codes(examWithout(T, 'moto', ['nrb'])), ['G5', 'G9']);
  assert.deepEqual(codes(examWithout(T, 'roof', ['bvm'])), ['G5', 'G6', 'G7', 'G9']);
  assert.deepEqual(codes(examWithout(T, 'saw', ['tourniquet'])), ['G7', 'G9']);
  assert.deepEqual(codes(examWithout(T, 'saw', ['spineno'])), []);
  assert.deepEqual(codes(examWithout(T, 'tree', ['binder'])), ['G7']);
  const r = examWithout(T, 'moto', ['scalp', 'eyes', 'face', 'trachea', 'jvd', 'cspine', 'abdomen', 'pelvis', 'genital', 'sample']);
  assert.equal(r.points, 32);
  assert.deepEqual(codes(r), ['G13']);
});

test('41 points with PPE missed still fails', () => {
  const r = examWithout(T, 'moto', ['ppe']);
  assert.equal(r.points, 41);
  assert.equal(r.pass, false);
});

test('medical automatic fails', () => {
  assert.deepEqual(codes(examWithout(M, 'chest', ['ppe'])), ['F2']);
  assert.deepEqual(codes(examWithout(M, 'chest', ['safe'])), ['F3']);
  assert.deepEqual(codes(examWithout(M, 'chest', ['transport'])), ['F1', 'F6']);
  assert.deepEqual(codes(examWithout(M, 'chest', ['report'])), ['F9']);
  assert.deepEqual(codes(examWithout(M, 'chest', ['nc', 'nrb'])), ['F4', 'F7']);
  assert.deepEqual(codes(examWithout(M, 'chest', ['vbp'])), ['F8'], 'nitro without a pressure');
  assert.deepEqual(codes(examWithout(M, 'chest', ['qed'])), ['F8'], 'nitro without the ED question');
  assert.deepEqual(codes(examWithout(M, 'sting', ['epi'])), ['F5', 'F7']);
  assert.deepEqual(codes(examWithout(M, 'asthma', ['mdi'])), ['F5']);
  assert.deepEqual(codes(examWithout(M, 'sugar', ['noox', 'nc', 'nrb'])), [], 'no oxygen needed');
  assert.deepEqual(codes(examWithout(M, 'sugar', ['glucose'])), ['F5']);
});

test('dangerous orders fail the station', () => {
  for (const [st, sc, a, code] of [[T, 'moto', 'tilt', 'G12'], [T, 'roof', 'npa', 'G12'], [T, 'tree', 'pelvisrock', 'G12'], [T, 'moto', 'tourniquet', 'G12'], [M, 'sting', 'nitro', 'F8'], [M, 'sugar', 'aspirin', 'F8'], [M, 'chest', 'epi', 'F8']]) {
    const run = new Run(st, sc, 'exam', 1);
    walk(run, { stopAt: 'transport' });
    if (sc === 'sting') run.do('epi');
    run.do(a);
    walk(run);
    run.finish();
    assert.deepEqual(codes(run.report()), [code], `${sc} ${a}`);
  }
});

test('vital signs are scored on the sheet\u2019s margins', () => {
  for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
    const run = new Run(M, 'chest', 'practice', seed);
    walk(run, { stopAt: 'vbp' });
    const { sys, dia, hr, rr } = run.actual;
    assert.ok(sys >= 108 && sys <= 136 && dia >= 64 && dia <= 86 && hr >= 60 && hr <= 92 && rr >= 12 && rr <= 20 && sys - dia >= 30);
    assert.equal(run.do('vbp').kind, 'open');
    assert.equal(run.do('vbp', { sys: sys + 12, dia }).kind, 'wrong');
    assert.equal(run.do('vbp', { sys, dia: dia - 11 }).kind, 'wrong');
    assert.equal(run.do('vbp', { sys: sys + 10, dia: dia - 10 }).kind, 'ok');
    assert.equal(run.do('vpulse', { value: hr + 11 }).kind, 'wrong');
    assert.equal(run.do('vpulse', { value: hr - 10 }).kind, 'ok');
    assert.equal(run.do('vresp', { value: rr + 6 }).kind, 'wrong');
    assert.equal(run.do('vresp', { value: rr + 5 }).kind, 'ok');
    assert.ok(run.missed.has('vbp') && run.missed.has('vpulse') && run.missed.has('vresp') && !run.missed.has('vqual'));
  }
});

test('an exam reading outside the margin costs the point and can be retaken', () => {
  const run = new Run(M, 'chest', 'exam', 1);
  walk(run, { stopAt: 'vbp' });
  const r = run.do('vbp', { sys: run.actual.sys + 30, dia: run.actual.dia });
  assert.equal(r.kind, 'ok');
  assert.ok(!run.isEarned('vbp'));
  assert.ok(run.done('vbp'));
  assert.equal(run.report().wrong.length, 1);
  act(run, 'vbp');
  assert.ok(run.isEarned('vbp'));
  assert.equal(run.report().wrong.length, 0);
});

test('the report: one slip is forgiven, two fail the station', () => {
  const go = (wrong) => {
    const run = new Run(M, 'chest', 'exam', 1);
    walk(run, { stopAt: 'report' });
    run.do('report', { wrong, text: 'My report.' });
    run.do('report', { wrong: [], text: 'Second try.' });
    run.finish();
    return codes(run.report());
  };
  assert.deepEqual(go([]), []);
  assert.deepEqual(go(['Background']), []);
  assert.deepEqual(go(['Background', 'What you did']), ['F9']);
});

test('the field impression counts once in the exam', () => {
  const run = new Run(M, 'sugar', 'exam', 1);
  walk(run, { stopAt: 'fieldimp' });
  run.do('imp_stroke');
  run.do('imp_sugar');
  assert.ok(!run.isEarned('fieldimp'));
});

test('medical history, exam and vitals can be done in any order', () => {
  const run = new Run(M, 'chest', 'practice', 1);
  walk(run, { stopAt: 'onset' });
  for (const a of ['vbp', 'chestlisten', 'allergies', 'severity', 'qed', 'jvd', 'onset', 'vqual']) assert.equal(act(run, a).kind, 'ok', a);
  assert.equal(run.missed.size, 0);
  assert.equal(run.do('imp_cardiac').kind, 'order');
});

test('practice stops unsafe treatment and explains it', () => {
  const run = new Run(M, 'chest', 'practice', 1);
  walk(run, { stopAt: 'treat', skip: ['qed'] });
  assert.equal(run.do('aspirin').kind, 'ok');
  const r = run.do('nitro');
  assert.equal(r.kind, 'danger');
  assert.match(r.text, /erectile/);
  assert.equal(run.do('qed').kind, 'extra');
  assert.equal(run.do('nitro').kind, 'ok');
});

test('epinephrine may come first in anaphylaxis, but not before a look at breathing', () => {
  const run = new Run(M, 'sting', 'practice', 1);
  walk(run, { stopAt: 'impression' });
  assert.equal(run.do('epi').kind, 'wrong');
  walk(run, { stopAt: 'ventilation' });
  assert.equal(run.do('epi').kind, 'ok');
  assert.ok(run.isEarned('treat'));
});

test('the clock stops the exam at the limit', () => {
  for (const [st, sc, code] of [[T, 'moto', 'G1'], [M, 'chest', 'F1']]) {
    const run = new Run(st, sc, 'exam', 1);
    run.do('ppe');
    run.tick(st.META.limit + 60);
    assert.ok(run.finished);
    assert.equal(run.clock, st.META.limit);
    assert.ok(codes(run.report()).includes(code));
    assert.equal(run.do('safe'), null);
  }
});

test('practice blocks out-of-order steps and remembers the miss', () => {
  const run = new Run(T, 'moto', 'practice', 1);
  assert.equal(run.do('safe').kind, 'order');
  assert.ok(run.missed.has('ppe'));
  assert.ok(!run.isEarned('safe'));
  assert.equal(run.do('approach').kind, 'order');
});

test('practice lets you stop the chainsaw bleeding right away', () => {
  const run = new Run(T, 'saw', 'practice', 1);
  walk(run, { stopAt: 'impression' });
  assert.equal(run.do('pressure').kind, 'ok');
  assert.equal(run.do('tourniquet').kind, 'ok');
  assert.ok(run.isEarned('bleeding'));
  assert.equal(run.missed.size, 0);
});

// ---- hands-on skills ----
const crits = (g) => (g.crit ?? []).map((c) => c[0]);
const all = (g) => g.earn === true;

test('breathing and pulse check: 10 seconds is the limit', () => {
  const a = { crit: 'B5' };
  assert.ok(all(GRADE.check({ secs: 5 }, a)));
  assert.ok(all(GRADE.check({ secs: 10 }, a)));
  assert.deepEqual(crits(GRADE.check({ secs: 10.4 }, a)), ['B5']);
  assert.deepEqual(crits(GRADE.check({ secs: 12 }, {})), [], 'the recheck costs its point only');
  assert.ok(GRADE.check({ secs: 4 }, a).note);
  assert.deepEqual(GRADE.check({ secs: 1.5 }, a).earn, []);
});

test('suction: over 30 seconds fails, over 15 is noted', () => {
  assert.ok(all(GRADE.suction({ secs: 9, clear: true })));
  assert.ok(GRADE.suction({ secs: 20, clear: true }).note);
  assert.deepEqual(crits(GRADE.suction({ secs: 31, clear: true })), ['B4']);
  assert.deepEqual(GRADE.suction({ secs: 3, clear: false }).earn, []);
});

test('ventilation: 10 to 12 in a minute, two bad volumes at most', () => {
  for (const [n, every, ok] of [[9, 6.6, false], [10, 6, true], [11, 5.5, true], [12, 5, true], [13, 4.6, false]]) {
    const g = GRADE.minute(bagged(n, every));
    assert.equal(g.earn.includes('rate'), ok, `${n}`);
    assert.deepEqual(crits(g), ok ? [] : ['B7']);
  }
  const mixed = (bad) => { const b = bagged(11, 5.5); for (let i = 0; i < bad; i += 1) b.breaths[i][1] = b.breaths[i][0] + 0.2; return GRADE.minute(b); };
  assert.deepEqual(crits(mixed(2)), []);
  assert.deepEqual(crits(mixed(3)), ['B8']);
  assert.deepEqual(crits(GRADE.minute(bagged(11, 5.5, 2))), ['B8'], 'too big counts too');
});

test('CPR: all five parts', () => {
  assert.equal(cycles(cprLog()).length, 5);
  const ok = GRADE.cpr(cprLog());
  assert.deepEqual([ok.earn.length, crits(ok)], [6, []]);
  for (const rate of [100, 120]) assert.deepEqual(crits(GRADE.cpr(cprLog({ rate }))), [], `${rate}`);
  const bad = (o) => GRADE.cpr(cprLog(o));
  const lost = (g) => ['cprrate', 'cprratio', 'cprrecoil', 'cprvol', 'cprpause'].filter((x) => !g.earn.includes(x));
  assert.deepEqual(lost(bad({ rate: 84 })), ['cprrate']);
  assert.deepEqual(lost(bad({ rate: 138 })), ['cprrate']);
  assert.deepEqual(lost(bad({ press: 0.05 })), ['cprrate'], 'taps are too shallow');
  assert.deepEqual(lost(bad({ press: 0.48 })), ['cprrecoil'], 'leaning');
  assert.deepEqual(lost(bad({ count: 24 })), ['cprratio']);
  assert.deepEqual(lost(bad({ puffs: 1 })), ['cprratio']);
  assert.deepEqual(lost(bad({ puff: 0.2 })), ['cprvol']);
  assert.deepEqual(lost(bad({ gap: 5 })), ['cprpause']);
  assert.deepEqual(crits(bad({ gap: 5 })), ['C4', 'C5']);
  assert.deepEqual(crits(bad({ rate: 84 })), ['C4']);
  assert.deepEqual(GRADE.cpr({ presses: [], breaths: [] }).earn, []);
});

test('AED pads: both places, either order', () => {
  const [a, b] = PADS.map((p) => [p.x, p.y]);
  assert.ok(all(GRADE.pads({ at: [a, b] })));
  assert.ok(all(GRADE.pads({ at: [b, a] })));
  assert.deepEqual(crits(GRADE.pads({ at: [[254, 208], [146, 284]] })), ['C6'], 'mirrored');
  assert.deepEqual(crits(GRADE.pads({ at: [a, a] })), ['C6']);
});

// Runs an exam and lets one action go differently.
function twist(st, change, { wait = {} } = {}) {
  const run = new Run(st, st.SCENARIOS[0].id, 'exam', 1);
  for (const g of st.SEQUENCE) {
    for (const s of g.steps) {
      for (const id of run.accept(s)[0]) {
        if (run.acted.has(id) || change[id] === null) continue;
        if (wait[id]) run.tick(wait[id]);
        if (change[id]) run.do(id, change[id]); else act(run, id);
      }
    }
  }
  run.finish();
  return run.report();
}

test('bag-valve mask automatic fails', () => {
  assert.deepEqual(codes(twist(B, {})), []);
  assert.deepEqual(codes(twist(B, { ppe: null })), ['B2']);
  assert.deepEqual(codes(twist(B, { responsive: null })), ['B5']);
  assert.deepEqual(codes(twist(B, { check: { secs: 14 } })), ['B5']);
  assert.deepEqual(codes(twist(B, { recheck: { secs: 14 } })), []);
  assert.deepEqual(codes(twist(B, { suction: { secs: 33, clear: true } })), ['B4']);
  assert.deepEqual(codes(twist(B, { suction: null })), ['B3']);
  assert.deepEqual(codes(twist(B, {}, { wait: { firstvent: 40 } })), ['B1']);
  assert.deepEqual(codes(twist(B, {}, { wait: { firstvent: 25 } })), []);
  assert.deepEqual(codes(twist(B, {}, { wait: { handoff: 40 } })), ['B1']);
  assert.deepEqual(codes(twist(B, {}, { wait: { oxygen: 60 } })), [], 'the assistant is bagging, so setting up may take a while');
  assert.deepEqual(codes(twist(B, { handoff: null }, { wait: { oxygen: 40 } })), ['B1']);
  assert.deepEqual(codes(twist(B, { handoff: null }, { wait: { oxygen: 10 } })), []);
  assert.deepEqual(codes(twist(B, { oxygen: null })), ['B6']);
  assert.deepEqual(codes(twist(B, { ventminute: bagged(20, 3) })), ['B7']);
  assert.deepEqual(codes(twist(B, { ventminute: null })), ['B7']);
  const run = new Run(B, 'apneic', 'exam', 1);
  walk(run, { stopAt: 'open' });
  run.do('compress');
  walk(run);
  run.finish();
  assert.deepEqual(codes(run.report()), ['B12']);
});

test('cardiac arrest automatic fails', () => {
  assert.deepEqual(codes(twist(C, {})), []);
  assert.deepEqual(codes(twist(C, { ppe: null })), ['C1']);
  assert.deepEqual(codes(twist(C, { safe: null })), [], 'scene safety is a point here, not an automatic fail');
  assert.deepEqual(codes(twist(C, { check: { secs: 15 } })), ['C2']);
  assert.deepEqual(codes(twist(C, {}, { wait: { cpr: 11 } })), ['C3']);
  assert.deepEqual(codes(twist(C, {}, { wait: { cpr: 10 } })), []);
  assert.deepEqual(codes(twist(C, { cpr: cprLog({ count: 20 }) })), ['C4']);
  assert.deepEqual(codes(twist(C, {}, { wait: { swap: 15 } })), ['C5']);
  assert.deepEqual(codes(twist(C, { swap: null })), ['C5']);
  assert.deepEqual(codes(twist(C, { pads: { at: [[200, 200], [220, 200]] } })), ['C6']);
  assert.deepEqual(codes(twist(C, { power: null })), ['C7']);
  assert.deepEqual(codes(twist(C, {}, { wait: { shock: 25 } })), ['C8']);
  assert.deepEqual(codes(twist(C, { clear2: null })), ['C9']);
  assert.deepEqual(codes(twist(C, {}, { wait: { resume: 15 } })), ['C10']);
  assert.deepEqual(codes(twist(C, { resume: null })), ['C10']);
});

test('the AED cannot be used before it is there', () => {
  const run = new Run(C, 'arrest', 'exam', 1);
  walk(run, { stopAt: 'startcpr' });
  assert.equal(run.do('power').kind, 'note');
  assert.ok(!run.isEarned('power'));
  assert.equal(run.do('shock').kind, 'note');
});

test('practice keeps what was right in CPR and asks for the rest again', () => {
  const run = new Run(C, 'arrest', 'practice', 1);
  walk(run, { stopAt: 'startcpr' });
  const r = run.do('cpr', cprLog({ n: 2, count: 22 }));
  assert.equal(r.kind, 'danger');
  assert.match(r.text, /22 to 2/);
  assert.ok(run.isEarned('cprrate') && !run.isEarned('cprratio') && run.missed.has('cprratio') && !run.missed.has('cprrate'));
  assert.equal(run.do('cpr', cprLog({ n: 2 })).kind, 'ok');
  assert.ok(run.isEarned('cprratio'));
});

test('practice counts down between suction and the first breath', () => {
  const run = new Run(B, 'apneic', 'practice', 1);
  walk(run, { stopAt: 'reopen' });
  assert.equal(Math.round(run.window().left), 30);
  run.tick(12);
  assert.equal(Math.round(run.window().left), 18);
  run.tick(25);
  walk(run, { stopAt: 'firstvent' });
  const r = act(run, 'bag');
  assert.equal(r.kind, 'ok');
  assert.match(r.warn, /37 seconds/);
  assert.ok(run.missed.has('firstvent'));
  assert.equal(run.window().label, 'Someone has to bag within');
});

test('clear, analyze, clear again, shock, resume', () => {
  const run = new Run(C, 'arrest', 'practice', 1);
  walk(run, { stopAt: 'clearan' });
  assert.equal(run.do('analyze').kind, 'order', 'nobody is clear');
  assert.match(run.do('clear').say, /^Stop CPR! Clear the patient/);
  assert.ok(run.isEarned('clearan') && !run.done('clear'));
  assert.equal(run.do('clear').kind, 'again', 'a second clear before the analysis is not the one for the shock');
  assert.notEqual(run.do('shock').kind, 'ok', 'not analyzed yet');
  assert.equal(run.do('analyze').who, 'AED');
  assert.equal(run.do('shock').crit, 'C9');
  assert.match(run.do('clear').say, /^Stay clear!/);
  assert.ok(run.done('clear'));
  assert.deepEqual(run.do('shock').got, ['shock']);
  assert.equal(run.do('resume').action.skill, 'resume');
  assert.deepEqual(run.do('resume', cprLog({ n: 1 })).got, ['resume']);
});

test('after the shock, telling the assistant to resume counts too, in time', () => {
  for (const [wait, want] of [[3, []], [15, ['C10']]]) {
    const run = new Run(C, 'arrest', 'exam', 1);
    walk(run, { stopAt: 'resume' });
    run.tick(wait);
    run.do('resumeask');
    assert.ok(run.isEarned('resume'));
    run.finish();
    assert.deepEqual(codes(run.report()), want);
  }
  const run = new Run(C, 'arrest', 'exam', 1);
  walk(run, { stopAt: 'clearan' });
  act(run, 'clear');
  assert.equal(run.do('shock').kind, 'note', 'blocked until the AED has analyzed');
  const rash = new Run(C, 'arrest', 'exam', 1);
  walk(rash, { stopAt: 'clearan' });
  rash.do('analyze');
  rash.finish();
  assert.ok(codes(rash.report()).includes('C9'), 'analyzing without clearing fails the exam');
});

test('flail chest: a mask earns oxygen, only the bag fixes the breathing', () => {
  const run = new Run(T, 'eject', 'practice', 1);
  walk(run, { stopAt: 'oxygen' });
  assert.deepEqual(run.do('nrb').got, ['oxygen']);
  assert.equal(run.do('ventok').kind, 'wrong');
  assert.equal(run.do('bulky').kind, 'wrong');
  assert.deepEqual(run.do('bvm').got, ['ventilation', 'chestinj']);
  assert.deepEqual(codes(examWithout(T, 'eject', ['bvm'])), ['G5', 'G6', 'G7', 'G9']);
});

test('stab wound: the second wound is found only on the back', () => {
  const run = new Run(T, 'stab', 'practice', 1);
  walk(run, { stopAt: '@roll' });
  assert.notEqual(run.do('dress').kind, 'ok');
  walk(run, { stopAt: 'wounds' });
  assert.equal(run.do('dress').kind, 'ok');
  assert.deepEqual(codes(examWithout(T, 'stab', ['pressure'])), ['G7', 'G9']);
});

test('stroke: last normal time and glucose before the alert, and never aspirin', () => {
  const run = new Run(M, 'stroke', 'practice', 1);
  walk(run, { stopAt: 'treat', skip: ['qlastwell'] });
  assert.match(run.do('strokealert').text, /last normal/);
  run.do('qlastwell');
  assert.equal(run.do('strokealert').kind, 'ok');
  assert.equal(run.do('aspirin').crit, 'F8');
  assert.equal(run.do('headup').kind, 'ok');
});

test('COPD: oxygen is never held back', () => {
  const run = new Run(M, 'copd', 'practice', 1);
  walk(run, { stopAt: 'oxygen' });
  assert.equal(run.do('noox').kind, 'wrong');
  assert.equal(run.do('nc').kind, 'ok');
  assert.deepEqual(codes(examWithout(M, 'copd', ['nc', 'nrb'])), ['F4', 'F5', 'F7']);
});

test('no two scenarios of a station share a name or a threat', () => {
  for (const st of [T, M]) {
    assert.equal(st.SCENARIOS.length, 6);
    assert.equal(new Set(st.SCENARIOS.map((x) => x.name)).size, 6);
    assert.equal(new Set(st.SCENARIOS.map((x) => x.threat)).size, 6);
  }
});

// ---- bleeding, long bone, joint ----
const twistIn = (st, id, change, opts) => twist({ ...st, SCENARIOS: [st.SCENARIO[id]] }, change, opts);

test('tourniquet: above the wound, off the joint, tight', () => {
  const arm = X.SCENARIO.forearm; const shin = X.SCENARIO.shin;
  const at = (sc, inches, stopped = true) => GRADE.tourniquet({ y: sc.wound - inches * 12, stopped }, null, sc);
  assert.ok(all(at(arm, 2)) && all(at(arm, 3)));
  assert.match(at(arm, 1).fix, /too close/);
  assert.match(at(arm, -3).fix, /between the wound and the heart/);
  assert.match(at(arm, 5.9).fix, /over the elbow/);
  assert.match(at(arm, 2.5, false).fix, /still bleeding/);
  assert.match(at(shin, 3).fix, /over the knee/);
  assert.ok(all(at(shin, 6.5)) && !at(shin, 6.5).note, 'just above the knee is right for this wound');
  assert.ok(all(at(X.SCENARIO.thigh, 2.5)) && !at(X.SCENARIO.thigh, 2.5).note);
  assert.match(at(X.SCENARIO.thigh, 7).note, /asks for 2 to 3/);
});

test('bleeding control automatic fails', () => {
  for (const { id } of X.SCENARIOS) assert.deepEqual(codes(twistIn(X, id, {})), []);
  assert.deepEqual(codes(twist(X, { ppe: null })), ['A1']);
  assert.deepEqual(codes(twist(X, { oxygen: null })), ['A2']);
  assert.deepEqual(codes(twist(X, { tourniquet: null })), ['A3']);
  assert.deepEqual(codes(twist(X, { transport: null })), ['A4']);
  assert.deepEqual(codes(twist(X, {}, { wait: { tourniquet: 70 } })), ['A3']);
  assert.deepEqual(codes(twist(X, {}, { wait: { tourniquet: 50 } })), []);
  assert.deepEqual(codes(twist(X, { position: null, warm: null })), [], 'five points still pass');
  assert.deepEqual(codes(twist(X, { position: null, warm: null, pressure: null })), ['A8']);
});

test('a tourniquet that does not hold can be done again, against the clock', () => {
  const run = new Run(X, 'forearm', 'exam', 1);
  walk(run, { stopAt: 'tourniquet' });
  const bad = run.do('tourniquet', { y: 380, stopped: true });
  assert.equal(bad.reply, 'The wound continues to bleed.');
  assert.ok(!run.isEarned('tourniquet'));
  run.tick(20);
  assert.deepEqual(act(run, 'tourniquet').got, ['tourniquet']);
  walk(run);
  run.finish();
  assert.deepEqual(codes(run.report()), []);
  assert.equal(run.report().wrong.length, 1);
});

test('dressings and pressure points only cost time, until the bleeding has stopped', () => {
  const run = new Run(X, 'thigh', 'practice', 1);
  walk(run, { stopAt: 'tourniquet' });
  const r = run.do('dressing');
  assert.equal(r.kind, 'extra');
  assert.equal(r.reply, 'The wound continues to bleed.');
  assert.ok(!run.missed.has('tourniquet'));
  assert.ok(!run.actionsFor('legR').some((a) => a.id === 'loosen'));
  act(run, 'tourniquet');
  assert.match(run.do('gauze').text, /already controlled/);
  assert.ok(run.actionsFor('legR').some((a) => a.id === 'loosen'));
  assert.equal(run.do('loosen').crit, 'A7');
});

test('long bone automatic fails, arm and leg', () => {
  for (const id of ['forearm', 'lowerleg']) {
    const t = (change) => codes(twistIn(L, id, change));
    assert.deepEqual(t({}), [], id);
    assert.deepEqual(t({ hold: null }), ['E1'], id);
    assert.deepEqual(t({ position: null }), ['E4'], id);
    assert.deepEqual(t({ feel1: null }), ['E5'], id);
    assert.deepEqual(t({ move2: null }), ['E5'], id);
    assert.deepEqual(t({ ties: { ys: [id === 'forearm' ? 340 : 660] } }), ['E3'], id);
  }
  assert.deepEqual(codes(twistIn(L, 'forearm', { sling: null })), ['E3']);
  assert.deepEqual(codes(twistIn(L, 'forearm', { ppe: null, measure: null })), [], 'eight points still pass');
});

test('the examiner writes each remark once', () => {
  const r = twistIn(L, 'forearm', { hold: null });
  assert.equal(r.wrong.filter((w) => /Nobody is holding/.test(w.why)).length, 1);
});

test('each check of pulse, feeling and movement counts where it belongs', () => {
  const run = new Run(L, 'forearm', 'exam', 1);
  walk(run, { stopAt: 'before' });
  act(run, 'pulse'); act(run, 'pulse');
  assert.ok(run.acted.has('pulse1') && !run.acted.has('pulse2'), 'twice before the splint is still the first check');
  walk(run, { skip: ['feel1', 'move1'], stopAt: 'after' });
  act(run, 'feel');
  assert.ok(run.acted.has('feel2') && !run.acted.has('feel1'), 'after the splint it is the second check');
  run.finish();
  assert.ok(codes(run.report()).includes('E5'));
});

test('splint length and ties hold both joints', () => {
  const [arm, leg] = L.SCENARIOS;
  assert.match(GRADE.splintends({ top: 360, bottom: 512 }, null, arm).fix, /elbow/);
  assert.match(GRADE.splintends({ top: 240, bottom: 512 }, null, arm).fix, /past the elbow/);
  assert.match(GRADE.splintends({ top: 318, bottom: 420 }, null, arm).fix, /wrist/);
  assert.match(GRADE.splintends({ top: 640, bottom: 870 }, null, leg).fix, /knee/);
  assert.match(GRADE.splintends({ top: 500, bottom: 800 }, null, leg).fix, /heel/);
  assert.deepEqual(GRADE.ties({ ys: [560, 700] }, null, leg).earn, ['above']);
  assert.match(GRADE.ties({ ys: [560, 700, 806] }, null, leg).note, /right on the break/);
  assert.deepEqual(GRADE.position({ wrist: 0, curl: 0 }, null, arm).earn, []);
  assert.ok(all(GRADE.position({ wrist: 20, curl: 0.4 }, null, arm)) && all(GRADE.position({ ankle: 90 }, null, leg)));
  assert.match(GRADE.position({ ankle: 130 }, null, leg).fix, /point down/);
});

test('joint automatic fails', () => {
  assert.deepEqual(codes(twist(J, {})), []);
  assert.deepEqual(codes(twist(J, { hold: null })), ['D1']);
  assert.deepEqual(codes(twist(J, { pulse1: null })), ['D4']);
  assert.deepEqual(codes(twist(J, { pulse2: null })), ['D4']);
  assert.deepEqual(codes(twist(J, { swathe: { y: 190, under: true } })), ['D3', 'D8']);
  assert.deepEqual(codes(twist(J, { sling: { point: [200, 200], knot: [236, 150] } })), ['D3', 'D8']);
  assert.deepEqual(codes(twist(J, { ppe: null, select: null })), [], 'seven points still pass');
  const run = new Run(J, 'shoulder', 'exam', 1);
  walk(run, { stopAt: 'before' });
  run.do('reduce');
  walk(run);
  run.finish();
  assert.deepEqual(codes(run.report()), ['D7']);
});

test('sling and swathe: where the point, the knot and the band go', () => {
  assert.ok(all(GRADE.sling({ point: SLING.elbow, knot: SLING.knots[0] })));
  assert.match(GRADE.sling({ point: SLING.elbow, knot: [210, 150] }).fix, /side of the neck/);
  assert.match(GRADE.sling({ point: SLING.elbow, knot: [292, 185] }).fix, /side of the neck/);
  assert.match(GRADE.swathe({ y: 250, under: false }).fix, /good arm free/);
  assert.match(GRADE.swathe({ y: 305, under: true }).fix, /only the forearm/);
});

test('the leg patient is never asked about fingers', () => {
  const { st } = new Run(L, 'lowerleg', 'exam', 1);
  for (const a of st.ACTIONS) assert.doesNotMatch(`${a.label} ${a.say ?? ''} ${a.reply ?? ''} ${a.no ?? ''}`, /finger|wrist|hand still|\barm\b|elbow|sling|palm/i, a.id);
  for (const a of st.ACTIONS.filter((x) => x.of)) assert.equal(a.target, st.ACTION[a.of].target, a.id);
});

test('every hands-on ghost in Learn is a right answer', () => {
  for (const st of [X, L, J]) for (const sc of st.SCENARIOS) for (const a of st.ACTIONS) {
    if (a.skill && sc.actions?.[a.id] !== null) assert.ok(all(GRADE[a.skill](GOOD[a.skill](sc), a, sc)) || a.skill === 'ties', `${sc.id}: ${a.id}`);
  }
});

test('suction is one movement at a time', () => {
  const run = new Run(B, 'apneic', 'practice', 1);
  walk(run, { stopAt: 'prepcath' });
  assert.equal(run.do('prepcath', { joined: 1 }).kind, 'wrong');
  assert.deepEqual(act(run, 'prepcath').got, ['prepcath']);
  assert.equal(act(run, 'vactest').kind, 'order', 'the pump is not on yet');
  act(run, 'suctionon');
  assert.equal(act(run, 'insertcath').kind, 'order', 'the vacuum comes first');
  assert.match(run.do('vactest', { peak: 180 }).text, /180 mmHg/);
  assert.equal(act(run, 'vactest').kind, 'ok');
  assert.match(run.do('insertcath', { covered: true }).text, /thumb was on the control hole/);
  assert.deepEqual(act(run, 'insertcath').got, ['insertcath']);
  assert.deepEqual(act(run, 'suction').got, ['suction']);
});

test('an exam without the vacuum check still passes, with a remark', () => {
  const r = twist(B, { vactest: null });
  assert.equal(r.points, 16);
  assert.ok(r.pass);
  assert.ok(r.notes.some((n) => /did not check the vacuum/.test(n)));
  assert.equal(twist(B, {}).notes.length, 0);
});

test('suctioning with the pump off does nothing in the exam', () => {
  const run = new Run(B, 'apneic', 'exam', 1);
  walk(run, { stopAt: 'suction', skip: ['suctionon', 'vactest'] });
  const r = act(run, 'suction');
  assert.equal(r.kind, 'note');
  assert.match(r.text, /pump is off/);
  act(run, 'suctionon');
  assert.deepEqual(act(run, 'suction').got, ['suction']);
});

test('oral airway: measured first, and past the tongue', () => {
  const run = new Run(B, 'apneic', 'practice', 1);
  walk(run, { stopAt: '@opasize' });
  assert.equal(act(run, 'opa').kind, 'order');
  assert.equal(run.do('opasize', { mm: 110, need: 90 }).crit, 'B9');
  assert.match(run.do('opasize', { mm: 80, need: 90 }).text, /too short/);
  const m = act(run, 'opasize');
  assert.equal(m.kind, 'ok');
  assert.ok(m.partial, 'measuring is half of the point');
  for (const [input, words] of [[{ way: 'down', turned: null }, /pushes the tongue back/], [{ way: 'up', turned: null }, /never turned/], [{ way: 'up', turned: 0 }, /before it was in/], [{ way: 'side', turned: 2 }, /only after/]]) {
    assert.match(run.do('opa', input).text, words);
  }
  const r = run.do('opa', { way: 'side', turned: 1, say: 'Sideways.' });
  assert.deepEqual([r.got, r.say], [['opa'], 'Sideways.']);
  assert.ok(all(GRADE.opainsert({ way: 'blade', turned: null })));
});

test('oral airway in the exam: no size, no airway; the wrong size costs it', () => {
  const run = new Run(B, 'apneic', 'exam', 1);
  walk(run, { stopAt: '@opasize' });
  assert.match(act(run, 'opa').text, /Which size/);
  assert.deepEqual(codes(twist(B, { opasize: { mm: 110, need: 90 } })), ['B9']);
  const short = twist(B, { opasize: { mm: 80, need: 90 } });
  assert.deepEqual([short.points, codes(short)], [15, []]);
  assert.equal(twist(B, { opa: { way: 'down', turned: null } }).points, 15);
});

test('oxygen: it has to flow, at 15, through the reservoir', () => {
  const good = GOOD.oxyset();
  const o = (order, flow = 15) => GRADE.oxyset({ order, flow });
  assert.ok(all(o(good.order)) && !o(good.order).note);
  assert.match(o(good.order, 10).fix, /flow is at 10/);
  assert.match(o(good.order, 0).fix, /at zero/);
  for (const [miss, words] of [['valve', /still closed/], ['tubeR', /both ends/], ['tubeB', /both ends/], ['res', /reservoir is missing/]]) {
    assert.match(o(good.order.filter((x) => x !== miss)).fix, words);
  }
  assert.match(o(['reg', 'tubeR', 'flow', 'valve', 'check', 'tubeB', 'res']).note, /opens the valve first/);
  assert.match(o(good.order.filter((x) => x !== 'check')).note, /did not check/);
  assert.deepEqual(codes(twist(B, { oxygen: { ...good, flow: 6 } })), ['B6']);
});

test('the COPD words give the COPD oxygen target', () => {
  const run = new Run(M, 'copd', 'exam', 1);
  for (const id of ['nc', 'nrb']) { assert.match(run.say(id), /90 or above/); assert.doesNotMatch(run.say(id), /94/); }
});

test('an unfinished run picks up where it was left, in every station and scenario', () => {
  for (const st of Object.values(STATIONS)) for (const sc of st.SCENARIOS) for (const mode of ['learn', 'practice']) {
    const stops = st.SEQUENCE.map((g) => g.steps[0]);
    for (const stop of stops.slice(1)) {
      const run = new Run(st, sc.id, mode, 7);
      walk(run, { stopAt: stop });
      if (!run.current()) continue;
      run.missed.add(st.STEPS[0].id);
      run.tick(3);
      const back = Run.resume(st, JSON.parse(JSON.stringify(run.snapshot())));
      assert.ok(back, `${st.META.id} ${sc.id} ${stop}`);
      assert.deepEqual([...back.run.earned.keys()], [...run.earned.keys()]);
      assert.deepEqual([...back.run.missed], [...run.missed]);
      assert.equal(back.run.nextAction().action.id, run.nextAction().action.id);
      assert.deepEqual([back.run.clock, back.run.view], [run.clock, run.view]);
      assert.ok(back.last.reply);
    }
  }
});

test('mistakes and time limits survive picking up again', () => {
  const run = new Run(C, 'arrest', 'practice', 1);
  walk(run, { stopAt: 'startcpr' });
  run.tick(6);
  run.do('cpr'); // opens the screen inside the limit
  run.tick(60);
  run.do('cpr', cprLog({ n: 2 }));
  const back = Run.resume(C, JSON.parse(JSON.stringify(run.snapshot())));
  assert.equal(back.last.warn, undefined);
  assert.equal(back.run.missed.size, 0);
  assert.equal(Run.resume(C, { ...run.snapshot(), points: 3 }), null, 'a changed station starts over');
  assert.equal(Run.resume(C, { ...run.snapshot(), calls: [['gone', null, 0]] }), null);
});

test('every opening is recorded with its current text, and saved for offline use', () => {
  const root = new URL('../', import.meta.url);
  const want = clips(STATIONS);
  assert.deepEqual(JSON.parse(readFileSync(new URL('audio/index.json', root), 'utf8')), JSON.parse(JSON.stringify(want)));
  const sw = readFileSync(new URL('sw.js', root), 'utf8');
  for (const n of Object.keys(want)) { assert.ok(existsSync(new URL(`audio/${n}.mp3`, root)), n); if (!/^emt-(trauma|medical|num)-/.test(n)) assert.ok(sw.includes(`'audio/${n}.mp3'`), `sw.js: ${n}`); } // those are many: kept once played
});

test('a slow moment inside a set is fine when the 30 come in time', () => {
  const log = cprLog({ rate: 118 });
  for (const c of cycles(log)) c.presses.slice(12).forEach((p) => { p[0] += 1.3; p[1] += 1.3; }); // one long gap in every set
  const g = GRADE.cpr(log);
  assert.ok(g.earn.includes('cprrate') && g.earn.includes('startcpr'), g.fix);
  assert.ok(!GRADE.cpr(cprLog({ rate: 85 })).earn.includes('cprrate'));
});

test('the live hint waits for a few slow presses', () => {
  const at = (gaps) => { let t = 0; return [[0, 0.2], ...gaps.map((g) => { t += g; return [t, t + 0.2]; })]; };
  const ok = Array(8).fill(0.55);
  assert.equal(pace(at(ok)), 'ok');
  assert.equal(pace(at([...ok, 1.4])), 'ok', 'one slow press');
  assert.equal(pace(at([...ok, 0.8, 0.8])), 'ok', 'two');
  assert.equal(pace(at([...ok, 0.8, 0.8, 0.8])), 'slow', 'three');
  assert.equal(pace(at([...ok, 0.4, 0.4, 0.4])), 'fast');
  assert.equal(pace(at([...Array(22).fill(0.55), 5])), 'slow', 'a set that is about to miss the average');
});

test('the manikin lights follow the Prestan bands', () => {
  const at = (gaps, len = 0.25) => { let t = 0; return [[0, len], ...gaps.map((g) => { t += g; return [t, t + len]; })]; };
  const on = (rate) => lights(at(Array(8).fill(60 / rate))).on.join('');
  assert.equal(lights([]).on.join(''), '0000');
  assert.equal(lights(at([])).on.join(''), '1111', 'first press');
  for (const [r, w] of [[50, '1000'], [70, '0100'], [90, '0010'], [94, '0010'], [96, '0011'], [101, '0011'], [110, '0011'], [119, '0011'], [124, '0011'], [135, '0111']]) assert.equal(on(r), w, `${r}`);
  assert.equal(lights(at(Array(8).fill(60 / 135))).flash, true);
  assert.equal(lights(at([...Array(8).fill(0.55), 1.4])).on.join(''), '0011', 'one slow press');
  assert.equal(lights([...at(Array(8).fill(0.55)), [5, 5.02]]).on.join(''), '0000', 'too shallow to click');
});

const top = new URL('../', import.meta.url);
test('recordings: the openings, and every word the EMT says in four stations', () => {
  const all = clips(STATIONS);
  for (const n of Object.keys(all)) assert.ok(n === 'ready' || STATIONS[n.split('-')[0]] || /^emt-(cardiac|bvm|trauma|medical|num)-/.test(n), n);
  for (const id of ['cardiac', 'bvm', 'trauma', 'medical']) {
    const st = STATIONS[id];
    const words = wordsOf(st);
    assert.equal(new Set(Object.values(words)).size, Object.keys(words).length, `${id}: one file per line`);
    for (const sc of st.SCENARIOS) {
      const run = new Run(st, sc.id, 'practice', 1);
      for (const a of st.ACTIONS) { const say = run.say(a.id); if (say && a.id !== 'shock') assert.ok(words[say], `${id} ${sc.id}: ${say}`); }
      for (const p of sc.report ?? []) for (const line of [p.right, ...p.wrong]) assert.ok(words[line], line);
    }
    assert.ok(!words['Shock delivered.'], 'the AED says that');
  }
});

test('a reading the examiner accepts can be spoken', () => {
  const M = STATIONS.medical;
  const all = clips(STATIONS);
  for (let seed = 1; seed < 400; seed += 1) {
    const run = new Run(M, M.SCENARIOS[0].id, 'practice', seed);
    const { sys, dia, hr, rr } = run.actual;
    for (const d of [-1, 0, 1]) {
      const lines = [[`Blood pressure is ${sys + 10 * d} over ${dia + 10 * d}.`, 2], [`Pulse: ${hr + 10 * d} a minute.`, 1], [`Respirations: ${rr + 5 * d} a minute.`, 1]];
      for (const [line, n] of lines) { const names = readingOf(line); assert.equal(names.length, n, line); names.forEach((x) => assert.ok(all[x], x)); }
    }
  }
  assert.deepEqual(readingOf('Blood pressure is 300 over 80.'), []);
  assert.deepEqual(readingOf('Hello'), []);
});

test('a new version never reloads the page during a run', async () => {
  const src = readFileSync(new URL('js/version.js', top), 'utf8');
  const runs = src.match(/const RUNS = .*/)[0]; const fn = src.match(/export const mayReload = .*/)[0].replace('export ', '');
  const may = new Function(`${runs}${fn};return mayReload`)();
  for (const h of ['', '#/', '#/cardiac']) assert.ok(may(h), h);
  for (const h of ['#/cardiac/practice/any', '#/bvm/exam/apneic', '#/bvm/continue', '#/bvm/order']) assert.ok(!may(h), h);
});

test('Skip this step walks every station to the end, one step at a time', () => {
  for (const st of Object.values(STATIONS)) for (const sc of st.SCENARIOS) for (const mode of ['learn', 'practice']) {
    const run = new Run(st, sc.id, mode, 1);
    let presses = 0;
    while (run.current()) {
      const { step } = run.nextAction();
      const res = run.skip();
      assert.equal(res.kind, 'ok', `${st.META.id} ${sc.id} ${step}: ${res.text}`);
      assert.ok(run.isEarned(step), `${st.META.id} ${sc.id} ${step} is still open`);
      if (mode === 'practice' && st.STEP[step]) assert.ok(run.missed.has(step), step);
      presses += 1;
      assert.ok(presses < 80);
      if (presses === 5) assert.ok(Run.resume(st, run.snapshot()), `${st.META.id} ${sc.id}: resumes after a skip`);
    }
    assert.equal(run.points(), st.META.total, `${st.META.id} ${sc.id}`);
  }
  assert.equal(new Run(C, 'arrest', 'exam', 1).skip(), null);
});

test('starting CPR in time is its own point, whatever the rate', () => {
  const at = (wait, input) => {
    const run = new Run(C, 'arrest', 'exam', 1);
    walk(run, { stopAt: 'startcpr' });
    run.tick(wait);
    run.do('cpr');
    run.do('cpr', input);
    return run;
  };
  for (const wait of [0, 4, 9]) {
    const slow = at(wait, cprLog({ rate: 85 }));
    assert.ok(slow.isEarned('startcpr'), `7 after ${wait} s`);
    assert.ok(!slow.isEarned('cprrate'), '8');
    assert.ok(slow.isEarned('cprratio') && slow.isEarned('cprrecoil'));
    slow.finish();
    assert.ok(!codes(slow.report()).includes('C3') && codes(slow.report()).includes('C4'));
  }
  const late = at(11, cprLog());
  late.finish();
  assert.ok(codes(late.report()).includes('C3'));
  for (const [wait, ok] of [[4, true], [9, true], [11, false]]) {
    const run = new Run(C, 'arrest', 'exam', 1);
    walk(run, { stopAt: 'resume' });
    run.tick(wait);
    run.do('resume');
    run.do('resume', cprLog({ n: 1 }));
    run.finish();
    assert.equal(!codes(run.report()).includes('C10'), ok, `17 after ${wait} s`);
    assert.ok(run.isEarned('resume'));
  }
});

test('the rate forgives an uneven hand', () => {
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const hand = (rate) => { // every gap up to 25 percent off
    const log = { presses: [], breaths: [] };
    let t = 5;
    for (let c = 0; c < 5; c += 1) {
      for (let i = 0; i < 30; i += 1) { log.presses.push([t, t + 0.18]); t += (60 / rate) * (0.75 + rnd() * 0.5); }
      for (let i = 0; i < 2; i += 1) { t += 0.8; log.breaths.push([t, t + 1]); t += 1; }
      t += 0.8;
    }
    return log;
  };
  for (const rate of [95, 110, 124]) {
    const log = hand(rate);
    assert.ok(GRADE.cpr(log).earn.includes('cprrate'), `${rate}`);
    let nag = 0; let green = 0; let n = 0;
    for (const c of cycles(log)) for (let i = 5; i <= 30; i += 1) { n += 1; const p = c.presses.slice(0, i); if (pace(p) !== 'ok') nag += 1; if (lights(p).on.join('') === '0011') green += 1; }
    if (rate === 110) assert.ok(nag / n < 0.1 && green / n > 0.75, `nag ${nag / n} green ${green / n}`);
  }
  assert.match(GRADE.cpr(cprLog({ rate: 94 })).note, /averaged 94/);
  assert.equal(GRADE.cpr(cprLog({ rate: 110 })).note, undefined);
  for (const rate of [80, 140]) assert.ok(!GRADE.cpr(cprLog({ rate })).earn.includes('cprrate'), `${rate}`);
});

test('the figure matches the patient', async () => {
  const { manikinSvg, limbAt } = await import('../js/art/body.js');
  const words = [];
  for (const st of Object.values(STATIONS)) for (const sc of st.SCENARIOS) {
    const text = JSON.stringify([sc.setup, sc.say, sc.reply, sc.name]);
    const woman = /\bwoman\b/i.test(text);
    assert.equal(!!sc.female, woman, `${st.META.id} ${sc.id}`);
    if (woman) words.push(sc.id);
  }
  assert.equal(words.length, 5);
  const ids = (o) => [...manikinSvg(o).matchAll(/data-region="(\w+)"/g)].map((m) => m[1]);
  for (const back of [false, true]) assert.deepEqual(ids({ back, female: true }), ids({ back }));
  for (const limb of ['arm', 'leg']) for (const y of [200, 330, 420, 480, 520, 600, 700, 800]) {
    const [m, w] = [limbAt(limb, 'L', y), limbAt(limb, 'L', y, true)];
    assert.ok(Math.abs(m.x - w.x) < 14 && w.w > 0.8 * m.w && w.w < m.w + 3, `${limb} ${y}`);
  }
});

test('shock skin is called diaphoretic', () => {
  for (const st of Object.values(STATIONS)) assert.doesNotMatch(JSON.stringify([st.SCENARIOS, st.STEPS, st.DECIDE, st.ACTIONS]), /moist|clammy|sweat/i, st.META.id);
});

test('the first From memory list asks only for steps already done', () => {
  for (const st of Object.values(STATIONS)) {
    if (st.RECALL.start !== 'start') continue;
    const items = st.ORDER_SETS.find((o) => o.id === 'start').items;
    assert.equal(items.length, st.STEPS.filter((s) => s.phase === 'start').length, st.META.id);
  }
});

test('the examiner says a right reading is right before giving the scenario numbers', () => {
  const M = STATIONS.medical;
  const to = (mode, id) => { const run = new Run(M, 'chest', mode, 3); while (run.nextAction() && run.nextAction().action.id !== id) assert.ok(mode === 'exam' ? act(run, run.nextAction().action.id) : run.skip()); return run; };
  const a = to('learn', 'vbp');
  const { sys, dia } = a.actual;
  const res = a.do('vbp', { sys, dia: dia + 4 });
  assert.equal(res.reply, 'Your reading is correct. For this scenario, use 152 over 94.');
  assert.match(res.say, /^Blood pressure is/);
  const b = to('practice', 'vbp');
  assert.notEqual(b.do('vbp', { sys: 200, dia: 40 }).kind, 'ok');
  assert.equal(b.do('vbp', { skip: true }).reply, 'Thank you. For this scenario, use 152 over 94.');
  const c = new Run(M, 'chest', 'exam', 3);
  for (const sys2 of [c.actual.sys, 200]) {
    const r = c.do('vbp', { sys: sys2, dia: c.actual.dia });
    if (r.reply) assert.match(r.reply, /^Thank you\. For this scenario/);
  }
  for (const sc of M.SCENARIOS) for (const id of ['vbp', 'vpulse', 'vresp']) assert.match(sc.reply[id], /^For this scenario, use /, sc.id);
});
