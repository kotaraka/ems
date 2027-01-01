// What the EMT says is recorded in these stations.
export const SPOKEN = ['cardiac', 'bvm', 'trauma', 'medical'];

// Every line of one scenario: [text, part of a file name]. The engine picks the words the same way.
export const linesOf = ({ ACTIONS, ACTION }, sc) => {
  const out = [];
  for (const a of ACTIONS) {
    if (a.id === 'shock') continue; // left to the AED, or you would hear it twice
    const own = sc.say?.[a.id] ?? sc.say?.[a.same];
    const text = own ?? a.say ?? ACTION[a.same]?.say;
    if (text) out.push([text, own ? `${sc.id}-${a.id}` : a.id]);
  }
  sc.report?.forEach((p, i) => [p.right, ...p.wrong].forEach((text, k) => out.push([text, `${sc.id}-report${i + 1}${'abc'[k]}`])));
  return out;
};
// text -> file name in audio/
export const wordsOf = (st) => {
  const out = {};
  for (const sc of st.SCENARIOS) for (const [text, name] of linesOf(st, sc)) out[text] ??= `emt-${st.META.id}-${name}`;
  return out;
};

// A vital sign you report is your own number, so it is put together from two pieces.
// The ranges hold every reading the examiner accepts.
const NUMBERS = {
  sys: [98, 146, (n) => `Blood pressure is ${n},`],
  dia: [54, 96, (n) => `over ${n}.`],
  hr: [50, 102, (n) => `Pulse: ${n} a minute.`],
  rr: [7, 25, (n) => `Respirations: ${n} a minute.`],
};
const numberClip = (kind, n) => (n >= NUMBERS[kind][0] && n <= NUMBERS[kind][1] ? `emt-num-${kind}-${n}` : null);
export const readingOf = (text) => {
  const bp = text.match(/^Blood pressure is (\d+) over (\d+)\.$/);
  const one = text.match(/^(Pulse|Respirations): (\d+) a minute\.$/);
  const names = bp ? [numberClip('sys', +bp[1]), numberClip('dia', +bp[2])] : one ? [numberClip(one[1] === 'Pulse' ? 'hr' : 'rr', +one[2])] : [];
  return names.includes(null) ? [] : names;
};

// The recorded openings: file name in audio/ and the text it reads.
export const clips = (stations) => {
  const out = {};
  for (const { META, INSTRUCTIONS, READY, SCENARIOS } of Object.values(stations)) {
    out[META.id] = INSTRUCTIONS;
    for (const sc of SCENARIOS) out[`${META.id}-${sc.id}`] = [sc.setup];
    out.ready = [READY];
  }
  for (const id of SPOKEN) Object.assign(out, Object.fromEntries(Object.entries(wordsOf(stations[id])).map(([text, name]) => [name, [text]])));
  for (const [kind, [lo, hi, say]] of Object.entries(NUMBERS)) for (let n = lo; n <= hi; n += 1) out[`emt-num-${kind}-${n}`] = [say(n)];
  return out;
};
export const openingOf = (station, scenario) => [station, `${station}-${scenario}`, 'ready'];
