// Judges the hands-on skills. Pure functions, so they can be tested in Node.
// Times are seconds unless a name says ms.
//
// Each returns { earn, fix, crit, note }:
//   earn  true for every step the action covers, or a list of step ids
//   fix   what went wrong, in words for the trainee
//   crit  [code, note] pairs that fail the station
//   note  worth knowing, but it cost nothing

const one = (n) => (Math.round(n * 10) / 10).toFixed(1).replace(/\.0$/, '');

// ---- limits. The state sheet sets the first group. The rest are ours. ----
export const LIMIT = {
  check: 10, // seconds, breathing and pulse together
  suction: 30, // B4 on the 2020 sheet
  rate: [10, 12], // breaths a minute
  volumeErrors: 2, // per minute
  pause: 10, // seconds without compressions
  cpr: [100, 120], // compressions a minute, AHA

  checkMin: 5, // AHA: at least 5 seconds
  suctionGoal: 15, // what instructors teach, and the older state manual
  squeeze: [0.5, 1.6], // a one-second squeeze, with room for thumbs
  press: 0.075, // shorter than this is a tap, not a compression
  recoil: 0.13, // time off the chest before the next one
  share: 0.8, // part of the compressions, breaths or cycles that has to be right
  set: [28, 32], // compressions counted as "30"
};

export function check({ secs }, { crit }) {
  if (secs > LIMIT.check) {
    const fix = `You took ${one(secs)} seconds. The limit is 10.`;
    return { earn: [], fix, crit: crit ? [[crit, `The breathing and pulse check took ${one(secs)} seconds.`]] : [] };
  }
  if (secs < 3) return { earn: [], fix: `You checked for ${one(secs)} seconds. That is too short to feel a weak pulse. Take 5 to 10.` };
  if (secs < LIMIT.checkMin) return { earn: true, note: `You checked for ${one(secs)} seconds. AHA asks for at least 5.` };
  return { earn: true };
}

export function suction({ secs, clear }) {
  if (secs > LIMIT.suction) {
    return { earn: [], fix: `You suctioned for ${one(secs)} seconds. Over 30 fails the station, because the patient gets no air meanwhile.`, crit: [['B4', `You suctioned for ${one(secs)} seconds.`]] };
  }
  if (!clear) return { earn: [], fix: 'You stopped before the mouth was clear. Air would push the vomit into the lungs.' };
  if (secs > LIMIT.suctionGoal) return { earn: true, note: `You suctioned for ${one(secs)} seconds. Aim for 15 or less.` };
  return { earn: true };
}

const volume = ([down, up]) => {
  const s = up - down;
  return s < LIMIT.squeeze[0] ? 'small' : s > LIMIT.squeeze[1] ? 'big' : 'ok';
};
const volumeWords = (breaths) => {
  const small = breaths.filter((b) => volume(b) === 'small').length;
  const big = breaths.filter((b) => volume(b) === 'big').length;
  return [small && `${small} too small, with no visible chest rise`, big && `${big} too big or too long`].filter(Boolean).join(', ');
};

export function firstBreaths({ breaths }) {
  const bad = breaths.filter((b) => volume(b) !== 'ok').length;
  return bad ? { earn: [], fix: `Of ${breaths.length} breaths: ${volumeWords(breaths)}. Squeeze for about one second, until the chest rises.` } : { earn: true };
}

// One full minute. The first breath starts the clock.
export function minute({ breaths }) {
  const n = breaths.length;
  const bad = breaths.filter((b) => volume(b) !== 'ok').length;
  const [lo, hi] = LIMIT.rate;
  const earn = [];
  const crit = [];
  const fix = [];
  if (bad <= LIMIT.volumeErrors) earn.push('vol');
  else {
    fix.push(`${bad} breaths had the wrong volume: ${volumeWords(breaths)}. Two a minute is the most allowed.`);
    crit.push(['B8', `${bad} breaths in a minute had the wrong volume.`]);
  }
  if (n >= lo && n <= hi) earn.push('rate');
  else {
    fix.push(`You gave ${n} breaths in one minute. It has to be 10, 11 or 12: one every 5 to 6 seconds.`);
    crit.push(['B7', `You gave ${n} breaths in one minute.`]);
  }
  return { earn, fix: fix.join(' '), crit };
}

// Splits a CPR log into cycles: a set of compressions, then its breaths.
export function cycles({ presses, breaths }) {
  const all = [...presses.map((p) => ({ k: 'c', p })), ...breaths.map((p) => ({ k: 'b', p }))].sort((a, b) => a.p[0] - b.p[0]);
  const out = [];
  for (const { k, p } of all) {
    let c = out.at(-1);
    if (k === 'c') {
      if (!c || c.breaths.length) { c = { presses: [], breaths: [] }; out.push(c); }
      c.presses.push(p);
    } else if (c) c.breaths.push(p);
  }
  return out;
}

export const setRate = (presses) => (presses.length < 2 ? 0 : (60 * (presses.length - 1)) / (presses.at(-1)[0] - presses[0][0]));

export function cpr(log) {
  const cs = cycles(log);
  const { share } = LIMIT;
  const deep = (p) => p[1] - p[0] >= LIMIT.press;
  const up = (p, next) => !next || next[0] - p[1] >= LIMIT.recoil;
  const part = (list, ok) => (list.length ? list.filter(ok).length / list.length : 0);
  const inRate = (c) => { const r = setRate(c.presses); return r >= LIMIT.cpr[0] - 1 && r <= LIMIT.cpr[1] + 1; };
  const recoils = (c) => part(c.presses, (p) => up(p, c.presses[c.presses.indexOf(p) + 1]));
  const inRatio = (c) => c.presses.length >= LIMIT.set[0] && c.presses.length <= LIMIT.set[1] && c.breaths.length === 2;
  const presses = cs.flatMap((c) => c.presses);
  const breaths = cs.flatMap((c) => c.breaths);
  const gaps = cs.slice(1).map((c, i) => c.presses[0][0] - cs[i].presses.at(-1)[1]);
  const inside = cs.flatMap((c) => c.presses.slice(1).map((p, i) => p[0] - c.presses[i][1]));
  const pause = Math.max(0, ...gaps, ...inside);
  const rates = cs.map((c) => Math.round(setRate(c.presses)));
  const recoilShare = cs.length ? cs.reduce((n, c) => n + recoils(c) * c.presses.length, 0) / presses.length : 0;

  const ok = {
    startcpr: cs.length > 0 && inRate(cs[0]) && part(cs[0].presses, deep) >= share && recoils(cs[0]) >= share,
    cprrate: part(cs, inRate) >= share && part(presses, deep) >= share,
    cprratio: part(cs, inRatio) >= share,
    cprrecoil: recoilShare >= share,
    cprvol: part(breaths, (b) => volume(b) === 'ok') >= share,
    cprpause: cs.length > 0 && pause <= LIMIT.pause,
  };
  const fix = [];
  if (part(cs, inRate) < share || !ok.startcpr) {
    const slow = rates.filter((r) => r < 100).length;
    const fast = rates.filter((r) => r > 120).length;
    if (slow || fast) fix.push(`Rate: ${rates.join(', ')} a minute. Stay between 100 and 120.`);
  }
  if (part(presses, deep) < share) fix.push('Too shallow. Press down and hold for a moment, do not just tap.');
  if (!ok.cprrecoil) fix.push('No full recoil. Let go completely between compressions.');
  if (!ok.cprratio) fix.push(`Ratio: you gave ${cs.map((c) => `${c.presses.length} to ${c.breaths.length}`).join(', ')}. It is 30 to 2.`);
  if (!ok.cprvol) fix.push(`Breaths: ${volumeWords(breaths) || 'none given'}. Squeeze for about one second.`);
  if (!ok.cprpause) fix.push(`You stopped compressions for ${one(pause)} seconds. The limit is 10.`);
  const five = ['cprrate', 'cprratio', 'cprrecoil', 'cprvol', 'cprpause'].filter((x) => ok[x]).length;
  const crit = [];
  if (five < 5) crit.push(['C4', `${five} of the 5 parts of high-quality CPR were right.`]);
  if (!ok.cprpause) crit.push(['C5', `You stopped compressions for ${one(pause)} seconds.`]);
  return { earn: Object.keys(ok).filter((x) => ok[x]), fix: fix.join(' '), crit, rates };
}

// Pad centers in the manikin's own coordinates. The patient faces you.
export const PADS = [
  { name: 'upper right chest, below the collarbone', x: 166, y: 208 },
  { name: 'lower left side, below the armpit', x: 274, y: 284 },
];
const PAD_REACH = 34;
export function pads({ at }) {
  const hit = PADS.map((t) => at.some(([x, y]) => Math.hypot(x - t.x, y - t.y) <= PAD_REACH));
  if (at.length === 2 && hit[0] && hit[1]) return { earn: true };
  const fix = 'One pad goes on the patient\u2019s upper right chest, below the collarbone. The other goes on the lower left side, below the armpit. The shock has to pass through the heart.';
  return { earn: [], fix, crit: [['C6', 'The pads were in the wrong place.']] };
}

export const GRADE = { check, suction, firstBreaths, minute, cpr, pads };
