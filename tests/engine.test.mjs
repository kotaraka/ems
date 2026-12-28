import test from 'node:test';
import assert from 'node:assert/strict';
import { Run } from '../js/engine.js';
import { STATIONS } from '../js/stations/index.js';

const T = STATIONS.trauma;
const M = STATIONS.medical;

// What a careful candidate would measure and report.
function inputFor(run, action) {
  const { sys, dia, hr, rr } = run.actual;
  if (action.measure === 'bp') return { sys: sys + 4, dia: dia - 4 };
  if (action.measure === 'hr') return { value: hr + 4 };
  if (action.measure === 'rr') return { value: rr - 2 };
  if (action.form) return { wrong: [], text: 'My report.' };
  return undefined;
}
const act = (run, id, input = inputFor(run, run.st.ACTION[id])) => run.do(id, input);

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
};

for (const st of [T, M]) {
  const { id } = st.META;
  test(`${id}: 42 points in the printed proportions`, () => {
    assert.equal(st.STEPS.length, 42);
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
        ...sc.first.flatMap((x) => x.split('|')), ...sc.must, ...Object.keys(sc.needs ?? {}), ...Object.values(sc.needs ?? {}).flat().map((n) => n.need),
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
    for (const p of Object.keys(st.RECALL)) assert.ok(st.ORDER_SETS.some((o) => o.id === st.RECALL[p]), p);
  });

  test(`${id}: quick review questions are well formed`, () => {
    const label = (x) => st.ACTION[x]?.label ?? x;
    for (const d of st.DECIDE) {
      assert.ok(st.STEP[d.step], d.step);
      assert.ok(d.text || st.SCENARIO[d.sc].reply[d.f], `${d.step}: no question`);
      const all = [d.right, ...d.wrong].map(label);
      assert.equal(new Set(all).size, all.length, `${d.step}: repeated option`);
      for (const x of [d.right, ...d.wrong]) assert.ok(st.ACTION[x] || /[ ]/.test(x), `${d.step}: ${x}`);
    }
  });

  for (const sc of st.SCENARIOS) {
    test(`${id} ${sc.id}: a clean exam scores 42 with no automatic fails, inside the limit`, () => {
      const run = new Run(st, sc.id, 'exam', 1);
      // life-threat care that jumps the line
      walk(run, { stopAt: sc.rush?.step === 'treat' ? 'ventilation' : undefined });
      if (sc.rush?.step === 'treat') { act(run, run.accept('treat')[0][0]); walk(run); }
      run.finish();
      const r = run.report();
      assert.equal(r.points, 42, JSON.stringify(r.lines.filter((l) => !l.ok).map((l) => l.id)));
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
        assert.equal(run.points(), 42);
        assert.equal(run.missed.size, 0);
      });
    }

    test(`${id} ${sc.id}: every action answers in every mode without crashing`, () => {
      const stops = st.SEQUENCE.map((g) => g.steps[0]);
      for (const mode of ['learn', 'practice', 'exam']) {
        for (const stop of [...stops, undefined]) {
          for (const a of st.ACTIONS) {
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
