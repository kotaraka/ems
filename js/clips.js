// What the EMT says is recorded in these stations: text -> file name in audio/.
export const SPOKEN = ['cardiac', 'bvm'];
export const wordsOf = ({ META, ACTIONS }) => {
  const out = {};
  // "Shock delivered" is left to the AED, or you would hear it twice.
  for (const a of ACTIONS) if (a.say && a.id !== 'shock') out[a.say] ??= `emt-${META.id}-${a.id}`;
  return out;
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
  return out;
};
export const openingOf = (station, scenario) => [station, `${station}-${scenario}`, 'ready'];
