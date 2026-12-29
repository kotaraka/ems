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
  cpr: [100, 120], // compressions a minute, AHA: the goal
  cprOk: [90, 130], // what scores: a mouse or a key is not a manikin
  lights: 5, // the two green lights reach this far past the goal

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

// National EMT curriculum: a working unit makes 300 mmHg. Tested with the tubing blocked.
export const VACUUM = 300;
export function assemble({ joined }) {
  return joined === 2 ? { earn: true } : { earn: [], fix: 'A connection is still loose. The unit would pull air instead of vomit.' };
}
export function vacuum({ peak }) {
  if (peak > VACUUM) return { earn: true };
  return { earn: [], fix: `The gauge only reached ${peak} mmHg. Keep the tubing pinched until it passes 300.`, retry: true, reply: `The gauge reached ${peak}, then fell back.` };
}
export function insertopen({ covered }) {
  return covered ? { earn: [], fix: 'Your thumb was on the control hole, so the catheter was already suctioning on the way in. Lift the thumb first.', reply: 'The catheter is in the mouth.' } : { earn: true };
}

// Oral airways for adults. Length from the corner of the mouth to the earlobe.
export const OPA_MM = [80, 90, 100, 110];
export function opasize({ mm, need }) {
  if (mm === need) return { earn: true };
  if (mm > need) return { earn: [], fix: 'That airway is too long. The tip goes past the earlobe, and in the throat it can push the epiglottis shut.', crit: [['B9', 'The oral airway was too long.']], reply: 'Noted.' };
  return { earn: [], fix: 'That airway is too short. The tip does not reach the earlobe, and in the mouth it can push the tongue back.', reply: 'Noted.' };
}
export function opainsert({ way, turned }) {
  if (way === 'down') return { earn: [], fix: 'Tip down without a tongue depressor pushes the tongue back into the throat. Turn the airway on the way in, or hold the tongue down.', reply: 'Noted.' };
  if (way === 'blade' || turned === 1) return { earn: true };
  const fix = turned === null ? 'You never turned it, so the tip still points the wrong way and the tongue can fall back.'
    : turned === 0 ? 'You turned it before it was in the mouth. Slide it in to the soft palate first, then turn.' : 'You turned it only after it was all the way in. Turn it when the tip reaches the soft palate.';
  return { earn: [], fix, reply: 'Noted.' };
}

// Oxygen on the bag. What has to be right is that it flows, at 15, through the
// reservoir. The order follows the national oxygen sheet; a slip in it is only noted.
export function oxyset({ order, flow }) {
  const at = (x) => order.indexOf(x);
  const has = (x) => at(x) >= 0;
  const fix = [];
  if (!has('valve')) fix.push('The tank valve is still closed, so nothing flows.');
  if (!has('tubeR') || !has('tubeB')) fix.push('The tubing is not connected at both ends.');
  if (!has('res')) fix.push('The reservoir is missing. Without it the bag cannot reach 85 percent oxygen.');
  if (flow !== 15) fix.push(flow ? `The flow is at ${flow}. The sheet asks for 15 liters per minute.` : 'The flow is at zero. Set it to 15 liters per minute.');
  if (fix.length) return { earn: [], fix: fix.join(' '), reply: 'Noted.' };
  const note = [
    at('flow') < at('valve') && 'You set the flow before you opened the valve. The national sheet opens the valve first, with the flow at zero, so that you can read the pressure and hear a leak.',
    !has('check') && 'You did not check the tank pressure or listen for leaks.',
    has('check') && at('check') < at('valve') && 'You read the gauge before the valve was open, so it could only show zero.',
  ].filter(Boolean);
  return { earn: true, ...(note.length && { note: note.join(' ') }) };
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

// The live hint in a set. One slow press says nothing; three of the last five do.
// Near the end the average decides, because that is what gets scored.
export function pace(presses) {
  const gaps = presses.slice(1).map((p, i) => p[0] - presses[i][0]).slice(-5);
  const [lo, hi] = LIMIT.cprOk;
  const slow = gaps.filter((g) => g > 60 / lo).length;
  const fast = gaps.filter((g) => g < 60 / hi).length;
  const avg = Math.round(setRate(presses));
  const late = presses.length >= 24;
  if (slow >= 3 || (late && avg < lo)) return 'slow';
  if (fast >= 3 || (late && avg > hi)) return 'fast';
  return 'ok';
}

// The four lights in the shoulder of a Prestan manikin: red, yellow, green, green.
// They only see presses that are deep enough to click. The rate is the middle one of the
// last seven gaps, so a few uneven presses do not move them.
export function lights(presses) {
  const off = { on: [0, 0, 0, 0], flash: false, says: 'off' };
  if (!presses.length || presses.at(-1)[1] - presses.at(-1)[0] < LIMIT.press) return off;
  if (presses.length === 1) return { on: [1, 1, 1, 1], flash: false, says: 'all on, ready' };
  const gaps = presses.slice(1).map((p, i) => p[0] - presses[i][0]).slice(-7).sort((a, b) => a - b);
  let r = Math.round(60 / gaps[Math.floor((gaps.length - 1) / 2)]);
  const [lo, hi] = [LIMIT.cpr[0] - LIMIT.lights, LIMIT.cpr[1] + LIMIT.lights];
  const p = pace(presses); // never two greens next to "Faster"
  if (p === 'slow') r = Math.min(r, lo - 1);
  if (p === 'fast') r = Math.max(r, hi + 1);
  if (r < 60) return { on: [1, 0, 0, 0], flash: false, says: 'red, under 60' };
  if (r < 80) return { on: [0, 1, 0, 0], flash: false, says: 'yellow, 60 to 79' };
  if (r < lo) return { on: [0, 0, 1, 0], flash: false, says: 'one green, 80 to 99' };
  if (r <= hi) return { on: [0, 0, 1, 1], flash: false, says: 'two greens, 100 to 120' };
  return { on: [0, 1, 1, 1], flash: true, says: 'two greens and flashing yellow, over 120' };
}

export function cpr(log) {
  const cs = cycles(log);
  const { share } = LIMIT;
  const deep = (p) => p[1] - p[0] >= LIMIT.press;
  const up = (p, next) => !next || next[0] - p[1] >= LIMIT.recoil;
  const part = (list, ok) => (list.length ? list.filter(ok).length / list.length : 0);
  const inRate = (c) => { const r = setRate(c.presses); return r >= LIMIT.cprOk[0] - 1 && r <= LIMIT.cprOk[1] + 1; };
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
    startcpr: cs.length > 0, // only that you started; the time limit is in WINDOWS, the quality is judged below
    cprrate: part(cs, inRate) >= share && part(presses, deep) >= share,
    cprratio: part(cs, inRatio) >= share,
    cprrecoil: recoilShare >= share,
    cprvol: part(breaths, (b) => volume(b) === 'ok') >= share,
    cprpause: cs.length > 0 && pause <= LIMIT.pause,
  };
  const fix = [];
  if (part(cs, inRate) < share) {
    const slow = rates.filter((r) => r < LIMIT.cprOk[0]).length;
    const fast = rates.filter((r) => r > LIMIT.cprOk[1]).length;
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
  const mean = Math.round(rates.reduce((n, r) => n + r, 0) / (rates.length || 1));
  const off = ok.cprrate && (mean < LIMIT.cpr[0] || mean > LIMIT.cpr[1]);
  return { earn: Object.keys(ok).filter((x) => ok[x]), fix: fix.join(' '), crit, rates, ...(off && { note: `Your compressions averaged ${mean} a minute. That scores here, but on a manikin aim for 100 to 120.` }) };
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

// ---- tourniquet, splint and sling. Heights are in the manikin's own units. ----
export const INCH = 12; // the outline is 5 feet 9 inches tall
const JOINT = { arm: { elbow: [300, 330], wrist: [404, 430] }, leg: { knee: [598, 648], ankle: [790, 830] } };

// Where a tourniquet sits. "Above" is toward the heart.
export function tqSpot(y, { limb, wound }) {
  const over = Object.keys(JOINT[limb]).find((j) => y >= JOINT[limb][j][0] - 4 && y <= JOINT[limb][j][1] + 4);
  if (y >= wound - INCH * 0.5) return { at: 'below' };
  if (over) return { at: 'joint', joint: over };
  const inches = (wound - y) / INCH;
  if (inches < 1.5) return { at: 'close' };
  const between = Object.values(JOINT[limb]).some(([a, b]) => a > y && b < wound);
  return { at: 'ok', inches, far: inches > 4.5 && !between };
}

export function tourniquet({ y, stopped }, _, sc) {
  const spot = tqSpot(y, sc);
  const bad = {
    below: 'That is not above the wound. The tourniquet goes between the wound and the heart, or the artery keeps pumping.',
    joint: `That is over the ${spot.joint}. Around a joint the bones shield the artery, so the bleeding does not stop. Move it just above the joint.`,
    close: 'That is too close to the wound. Leave 2 to 3 inches.',
  }[spot.at] ?? (!stopped && 'You locked the rod while the wound was still bleeding. Keep turning until it stops.');
  if (bad) return { earn: [], fix: bad, retry: true, reply: 'The wound continues to bleed.' };
  if (spot.far) return { earn: true, note: `You put the tourniquet about ${Math.round(spot.inches)} inches above the wound. It works, but Connecticut\u2019s protocol asks for 2 to 3.` };
  return { earn: true };
}

// A splint has to reach past the joints it holds.
export const FIT = {
  arm: { top: [292, 344], bottom: [452, 560], ideal: [318, 512] },
  leg: { top: [440, 574], bottom: [838, 900], ideal: [500, 872] },
};
export function splintends({ top, bottom }, _, { limb }) {
  const f = FIT[limb];
  const fix = [];
  if (top > f.top[1]) fix.push(limb === 'arm' ? 'The splint is too short at the top. Start it at the elbow.' : 'The splint is too short at the top. It has to start well above the knee, or the knee can still bend.');
  if (top < f.top[0]) fix.push(limb === 'arm' ? 'The splint runs past the elbow. A straight board cannot follow a bent elbow. Start it at the elbow; the sling holds the elbow later.' : 'The splint starts too high. It would press into the groin.');
  if (bottom < f.bottom[0]) fix.push(limb === 'arm' ? 'The splint is too short at the bottom. It has to pass the wrist and support the hand.' : 'The splint is too short at the bottom. It has to reach past the heel, or the ankle can still move.');
  return fix.length ? { earn: [], fix: fix.join(' '), reply: 'Noted.' } : { earn: true };
}

export const TIES = { arm: [342, 392, 446], leg: [556, 660, 745, 806] };
export function ties({ ys }, _, { limb, injury }) {
  const has = (a, b) => ys.some((y) => y >= a && y <= b);
  const note = ys.some((y) => Math.abs(y - injury) < INCH) ? 'One tie sits right on the break. Keep them above and below it.' : undefined;
  if (limb === 'arm') {
    const high = has(326, injury - INCH);
    const low = has(404, 505);
    const fix = [!high && 'Nothing holds the splint between the elbow and the break.', !low && 'Nothing holds the wrist and hand, so the wrist can still move.'].filter(Boolean);
    return fix.length ? { earn: [], fix: fix.join(' '), note, reply: 'Noted.' } : { earn: true, note };
  }
  const knee = has(440, 600);
  const ankle = has(778, 862);
  const fix = [!knee && 'No tie above the knee, so the knee can still bend.', !ankle && 'No tie at the ankle or foot, so the ankle can still move.'].filter(Boolean);
  return { earn: [knee && 'above', ankle && 'below'].filter(Boolean), fix: fix.join(' '), note, ...(fix.length && { reply: 'Noted.' }) };
}

// Position of function: how the hand or foot rests by itself.
export const REST = { wrist: [10, 40], curl: [0.22, 0.7], ankle: [80, 103] };
export function position(input, _, { limb }) {
  const inside = (k) => input[k] >= REST[k][0] && input[k] <= REST[k][1];
  if (limb === 'leg') {
    if (inside('ankle')) return { earn: true };
    return { earn: [], fix: input.ankle > 90 ? 'The toes point down too far. Bring the foot to a right angle with the leg.' : 'The foot is bent up too far. Bring it to a right angle with the leg.', reply: 'Noted.' };
  }
  const fix = [];
  if (!inside('wrist')) fix.push(input.wrist < REST.wrist[0] ? 'The wrist should be bent back a little, about 20 to 30 degrees.' : 'The wrist is bent back too far. About 20 to 30 degrees is right.');
  if (!inside('curl')) fix.push(input.curl < REST.curl[0] ? 'The fingers should not be straight. Let them curl around a roll of gauze.' : 'That is a fist. Let the fingers curl loosely around a roll of gauze.');
  return fix.length ? { earn: [], fix: fix.join(' '), reply: 'Noted.' } : { earn: true };
}

export const SLING = { elbow: [317, 310], knots: [[180, 150], [240, 150]], swathe: [214, 288] };
export function sling({ point, knot }) {
  const near = ([x, y], [a, b], r) => Math.hypot(x - a, y - b) <= r;
  const fix = [];
  if (!near(point, SLING.elbow, 32)) fix.push('The point of the triangle goes at the elbow, so that it can cradle it.');
  if (!SLING.knots.some((k) => near(knot, k, 22))) fix.push('The knot goes at the side of the neck, not on the throat, the spine or the injured shoulder.');
  return fix.length ? { earn: [], fix: fix.join(' '), reply: 'Noted.' } : { earn: true };
}
export function swathe({ y, under }) {
  const fix = [];
  if (y < SLING.swathe[0]) fix.push('That is over the injured shoulder itself. Put the swathe lower, across the upper arm.');
  if (y > SLING.swathe[1]) fix.push('That holds only the forearm. The swathe has to press the upper arm against the chest.');
  if (!under) fix.push('Leave the good arm free. The swathe goes under it, around the chest.');
  return fix.length ? { earn: [], fix: fix.join(' '), reply: 'Noted.' } : { earn: true };
}

export const GRADE = { check, assemble, vacuum, insertopen, opasize, opainsert, oxyset, suction, firstBreaths, minute, cpr, resume: () => ({ earn: true }), pads, tourniquet, splintends, ties, position, sling, swathe };
