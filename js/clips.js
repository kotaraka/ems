// The recorded openings: file name in audio/ and the text it reads.
export const clips = (stations) => {
  const out = {};
  for (const { META, INSTRUCTIONS, READY, SCENARIOS } of Object.values(stations)) {
    out[META.id] = INSTRUCTIONS;
    for (const sc of SCENARIOS) out[`${META.id}-${sc.id}`] = [sc.setup];
    out.ready = [READY];
  }
  return out;
};
export const openingOf = (station, scenario) => [station, `${station}-${scenario}`, 'ready'];
