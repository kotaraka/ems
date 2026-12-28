import test from 'node:test';
import assert from 'node:assert/strict';
import { Run } from '../js/engine.js';
import { STEPS, PHASES, ACTIONS, ACTION, ACCEPT, SEQUENCE, META, TARGETS } from '../js/stations/trauma.js';
import { SCENARIOS } from '../js/stations/trauma-scenarios.js';

// Walks the recommended path. skip leaves actions out; swap reorders by hand.
function walk(run, { skip = [], stopAt } = {}) {
  let guard = 0;
  for (const g of SEQUENCE) {
    for (const s of g.steps) {
      if (s === stopAt) return;
      const alts = run.accept(s);
      for (const a of alts[0]) {
        if (skip.includes(a) || run.acted.has(a)) continue;
        run.do(a);
        guard += 1;
        assert.ok(guard < 200);
      }
    }
  }
}

test('the sheet has 42 points in the printed proportions', () => {
  assert.equal(STEPS.length, 42);
  const by = Object.fromEntries(PHASES.map((p) => [p.id, STEPS.filter((s) => s.phase === p.id).length]));
  assert.deepEqual(by, { scene: 6, primary: 13, transport: 1, history: 2, secondary: 19, reassess: 1 });
});

test('the sequence covers every step once', () => {
  const seq = SEQUENCE.flatMap((g) => g.steps).filter((s) => !s.startsWith('@'));
  assert.deepEqual([...seq].sort(), STEPS.map((s) => s.id).sort());
});

test('every action id used by scenarios exists', () => {
  for (const sc of SCENARIOS) {
    const ids = [
      ...Object.values(sc.accept ?? {}).flat(2), ...Object.keys(sc.info ?? {}), ...sc.first, ...sc.must,
      ...Object.keys(sc.bad ?? {}), ...Object.keys(sc.say ?? {}), ...Object.keys(sc.reply ?? {}), ...Object.keys(sc.marks ?? {}),
    ];
    for (const id of ids) assert.ok(ACTION[id], `${sc.id}: ${id}`);
    for (const m of Object.values(sc.marks)) assert.ok(TARGETS[m.region], `${sc.id}: ${m.region}`);
  }
  for (const alts of Object.values(ACCEPT)) for (const id of alts.flat()) assert.ok(ACTION[id], id);
  for (const a of ACTIONS) assert.ok(TARGETS[a.target], a.id);
});

for (const sc of SCENARIOS) {
  test(`${sc.id}: a clean exam scores 42 with no critical fails, inside the limit`, () => {
    const run = new Run(sc.id, 'exam', 1);
    walk(run);
    run.finish();
    const r = run.report();
    assert.equal(r.points, 42, JSON.stringify(r.lines.filter((l) => !l.ok).map((l) => l.id)));
    assert.deepEqual(r.crits, []);
    assert.ok(r.pass);
    assert.deepEqual(r.late, []);
    assert.ok(r.time < 300, `takes ${r.time}s of action time`);
  });

  for (const mode of ['learn', 'practice']) {
    test(`${sc.id}: following the ${mode} pointer finishes without a miss`, () => {
      const run = new Run(sc.id, mode, 2);
      let n = 0;
      while (run.current()) {
        const { action } = run.nextAction();
        const seen = run.targetsInView().includes(action.target)
          && run.actionsFor(action.target).some((a) => a.id === action.id);
        assert.ok(seen, `${action.id} is not reachable from the ${run.view} view`);
        const r = run.do(action.id);
        assert.equal(r.kind, 'ok', `${action.id}: ${r.kind} ${r.text ?? ''}`);
        assert.ok(r.reply && r.reply !== 'Noted.' || action.id === 'ppe', `${action.id} has no reply`);
        assert.ok(r.say, `${action.id} has nothing to say`);
        n += 1;
        assert.ok(n < 100);
      }
      assert.equal(run.points(), 42);
      assert.equal(run.missed.size, 0);
    });
  }

  test(`${sc.id}: every action answers in every mode without crashing`, () => {
    for (const mode of ['learn', 'practice', 'exam']) {
      for (const stop of ['ppe', 'impression', 'airway', 'oxygen', 'transport', 'scalp', 'wounds', undefined]) {
        for (const a of ACTIONS) {
          const run = new Run(sc.id, mode, 3);
          walk(run, { stopAt: stop });
          const r = run.do(a.id);
          assert.ok(r.kind);
          assert.ok(r.text || r.reply, `${a.id} is silent`);
          assert.ok(!/undefined/.test(JSON.stringify(r)), a.id);
        }
      }
    }
  });
}

const examWithout = (scenario, skip) => {
  const run = new Run(scenario, 'exam', 1);
  walk(run, { skip });
  run.finish();
  return run.report();
};
const codes = (r) => r.crits.map((c) => c.code);

test('critical fails', () => {
  assert.deepEqual(codes(examWithout('moto', ['ppe'])), ['G2']);
  assert.deepEqual(codes(examWithout('moto', ['safe'])), ['G3']);
  assert.deepEqual(codes(examWithout('moto', ['spinehold'])), ['G4']);
  assert.deepEqual(codes(examWithout('moto', ['transport'])), ['G1', 'G8']);
  assert.deepEqual(codes(examWithout('moto', ['seal'])), ['G7', 'G9']);
  assert.deepEqual(codes(examWithout('moto', ['nrb'])), ['G5', 'G9']);
  assert.deepEqual(codes(examWithout('roof', ['bvm'])), ['G5', 'G6', 'G7', 'G9']);
  assert.deepEqual(codes(examWithout('saw', ['tourniquet'])), ['G7', 'G9']);
  assert.deepEqual(codes(examWithout('saw', ['spineno'])), []);
  assert.deepEqual(codes(examWithout('tree', ['binder'])), ['G7']);
});

test('41 points with PPE missed still fails', () => {
  const r = examWithout('moto', ['ppe']);
  assert.equal(r.points, 41);
  assert.equal(r.pass, false);
});

test('G13 below 33 points', () => {
  const r = examWithout('moto', ['scalp', 'eyes', 'face', 'trachea', 'jvd', 'cspine', 'abdomen', 'pelvis', 'genital', 'sample']);
  assert.equal(r.points, 32);
  assert.deepEqual(codes(r), ['G13']);
});

test('dangerous orders are G12', () => {
  for (const [sc, a] of [['moto', 'tilt'], ['roof', 'npa'], ['tree', 'pelvisrock'], ['moto', 'tourniquet']]) {
    const run = new Run(sc, 'exam', 1);
    walk(run, { stopAt: 'transport' });
    run.do(a);
    walk(run);
    run.finish();
    assert.deepEqual(codes(run.report()), ['G12'], `${sc} ${a}`);
  }
});

test('the clock stops the exam at 10 minutes and G1 applies', () => {
  const run = new Run('moto', 'exam', 1);
  run.do('ppe');
  run.tick(700);
  assert.ok(run.finished);
  assert.equal(run.clock, META.limit);
  assert.ok(codes(run.report()).includes('G1'));
  assert.equal(run.do('safe'), null);
});

test('practice blocks out-of-order steps and remembers the miss', () => {
  const run = new Run('moto', 'practice', 1);
  const r = run.do('safe');
  assert.equal(r.kind, 'order');
  assert.ok(run.missed.has('ppe'));
  assert.ok(!run.isEarned('safe'));
  assert.equal(run.do('approach').kind, 'order');
});

test('practice lets you stop the chainsaw bleeding right away', () => {
  const run = new Run('saw', 'practice', 1);
  walk(run, { stopAt: 'impression' });
  assert.equal(run.do('pressure').kind, 'ok');
  assert.equal(run.do('tourniquet').kind, 'ok');
  assert.ok(run.isEarned('bleeding'));
  assert.equal(run.missed.size, 0);
});
